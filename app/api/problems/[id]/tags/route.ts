import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const addTagSchema = z.object({ tagId: z.string() });

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const problem = await prisma.problem.findFirst({
      where: { id, userId: session.user.id },
    });
    if (!problem) return NextResponse.json({ error: "Problem not found" }, { status: 404 });

    const parsed = addTagSchema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });

    await prisma.problemTag.upsert({
      where: { problemId_tagId: { problemId: id, tagId: parsed.data.tagId } },
      update: {},
      create: { problemId: id, tagId: parsed.data.tagId },
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Error adding tag:", error);
    return NextResponse.json({ error: "Failed to add tag" }, { status: 500 });
  }
}
