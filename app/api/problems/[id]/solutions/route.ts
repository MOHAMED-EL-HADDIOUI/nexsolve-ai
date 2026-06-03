import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendClaudeMessageStream } from "@/lib/claude";
import type { StreamUsage } from "@/lib/claude";
import { chargeAi, chargeErrorResponse } from "@/lib/billing-guard";
import { logAiUsage } from "@/lib/ai-usage-logger";

const createSchema = z.object({
  nodeId: z.string().min(1),
  nodeDescription: z.string().min(1).max(10_000),
});

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = createSchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }
    const { nodeId, nodeDescription } = parsed.data;

    const problem = await prisma.problem.findUnique({
      where: { id },
    });

    if (!problem) {
      return NextResponse.json({ error: "Problem not found" }, { status: 404 });
    }

    if (problem.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Check for cached response
    const cachedResponse = await prisma.aIResponse.findFirst({
      where: {
        problemId: id,
        nodeId,
        cached: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // -----------------------------------------------------------------------
    // Cache hit – return a normal JSON response immediately (no AI call)
    // -----------------------------------------------------------------------
    if (cachedResponse) {
      const solutionContent = cachedResponse.response;

      // Get current version number
      const lastSolution = await prisma.solution.findFirst({
        where: {
          problemId: id,
          nodeId,
        },
        orderBy: {
          version: "desc",
        },
      });

      const version = (lastSolution?.version || 0) + 1;

      // Deactivate previous solutions
      await prisma.solution.updateMany({
        where: {
          problemId: id,
          nodeId,
        },
        data: {
          isActive: false,
        },
      });

      // Create new solution
      const solution = await prisma.solution.create({
        data: {
          problemId: id,
          nodeId,
          content: solutionContent,
          version,
          isActive: true,
        },
      });

      return NextResponse.json(solution);
    }

    // -----------------------------------------------------------------------
    // Cache miss – stream AI response via SSE
    // -----------------------------------------------------------------------

    // Charge only when we actually hit the AI (cache hits are free).
    const charge = await chargeAi({ userId: session.user.id, operation: "solution" });
    if (!charge.ok) {
      const err = chargeErrorResponse(charge);
      return NextResponse.json(err.body, { status: err.status });
    }

    // Fetch user custom AI configuration
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        customAiProvider: true,
        customApiKey: true,
        customApiUrl: true,
        customApiModel: true,
      },
    });

    const userConfig = {
      customAiProvider: user?.customAiProvider,
      customApiKey: user?.customApiKey,
      customApiUrl: user?.customApiUrl,
      customApiModel: user?.customApiModel,
    };

    const problemContext = `${problem.title}\n\n${problem.description}`;
    const systemPrompt =
      "You are an expert problem solver. Generate practical, actionable solutions with clear steps and recommendations.";
    const messages = [
      {
        role: "user" as const,
        content: `Context: ${problemContext}\n\nGenerate a detailed solution for: ${nodeDescription}`,
      },
    ];

    const aiStream = sendClaudeMessageStream(messages, systemPrompt, userConfig);
    const encoder = new TextEncoder();
    let fullContent = "";
    let streamUsage: StreamUsage | null = null;
    let seenDone = false;

    const responseStream = new ReadableStream({
      async start(controller) {
        const reader = aiStream.getReader();
        const decoder = new TextDecoder();
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            controller.enqueue(value);

            // Parse SSE lines to accumulate content
            const text = decoder.decode(value, { stream: true });
            for (const line of text.split("\n")) {
              if (!line.startsWith("data: ")) continue;
              const payload = line.slice(6).trim();
              if (payload === "[DONE]") {
                seenDone = true;
                continue;
              }
              try {
                const parsed = JSON.parse(payload);
                if (!seenDone && parsed.token) fullContent += parsed.token;
                if (seenDone && parsed.usage) streamUsage = parsed.usage;
              } catch {
                // ignore non-JSON payloads
              }
            }
          }
        } finally {
          reader.releaseLock();

          // ---------------------------------------------------------------
          // Persist after stream completes
          // ---------------------------------------------------------------
          try {
            const tokensUsed = streamUsage?.tokensUsed ?? 0;

            // Log AI usage
            if (streamUsage) {
              await logAiUsage({
                userId: session.user!.id,
                model: streamUsage.model,
                provider: streamUsage.provider,
                inputTokens: streamUsage.inputTokens,
                outputTokens: streamUsage.outputTokens,
                operation: "solution",
              });
            }

            // Cache the response
            await prisma.aIResponse.create({
              data: {
                problemId: id,
                nodeId,
                prompt: nodeDescription,
                response: fullContent,
                tokensUsed,
                cached: true,
              },
            });

            // Get current version number
            const lastSolution = await prisma.solution.findFirst({
              where: {
                problemId: id,
                nodeId,
              },
              orderBy: {
                version: "desc",
              },
            });

            const version = (lastSolution?.version || 0) + 1;

            // Deactivate previous solutions
            await prisma.solution.updateMany({
              where: {
                problemId: id,
                nodeId,
              },
              data: {
                isActive: false,
              },
            });

            // Create new solution
            const solution = await prisma.solution.create({
              data: {
                problemId: id,
                nodeId,
                content: fullContent,
                version,
                isActive: true,
              },
            });

            // Send the persisted solution as a final SSE event
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ solution })}\n\n`),
            );
          } catch (persistError) {
            console.error("Error persisting solution after stream:", persistError);
          }

          controller.close();
        }
      },
    });

    return new Response(responseStream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Error generating solution:", error);
    return NextResponse.json({ error: "Failed to generate solution" }, { status: 500 });
  }
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const nodeId = searchParams.get("nodeId");

    if (!nodeId) {
      return NextResponse.json({ error: "Node ID is required" }, { status: 400 });
    }

    // Verify user has access to the problem
    const problem = await prisma.problem.findFirst({
      where: {
        id,
        OR: [
          { userId: session.user.id },
          {
            team: {
              members: {
                some: {
                  userId: session.user.id,
                },
              },
            },
          },
        ],
      },
    });

    if (!problem) {
      return NextResponse.json(
        { error: "Problem not found or access denied" },
        { status: 404 },
      );
    }

    const solutions = await prisma.solution.findMany({
      where: {
        problemId: id,
        nodeId,
      },
      orderBy: {
        version: "desc",
      },
    });

    return NextResponse.json(solutions);
  } catch (error) {
    console.error("Error fetching solutions:", error);
    return NextResponse.json({ error: "Failed to fetch solutions" }, { status: 500 });
  }
}
