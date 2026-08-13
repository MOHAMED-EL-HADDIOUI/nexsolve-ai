import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { validateSafeOutboundUrl } from "@/lib/url-security";
import { decrypt } from "@/lib/encryption";
import { getDefaultModel } from "@/lib/ai-config";
import { getPrompt } from "@/lib/prompts";
import { withRetry, getFallbackProvider, isRetryableError } from "@/lib/ai-retry";

export interface ClaudeMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ClaudeResponse {
  content: string;
  tokensUsed: number;
  inputTokens: number;
  outputTokens: number;
  model: string;
  provider: string;
}

export interface StreamUsage {
  inputTokens: number;
  outputTokens: number;
  tokensUsed: number;
  model: string;
  provider: string;
}

export interface UserAIConfig {
  customAiProvider?: string | null;
  customApiKey?: string | null;
  customApiUrl?: string | null;
  customApiModel?: string | null;
}

type ProblemNodeData = {
  id: string;
  title: string;
  description: string;
  children: ProblemNodeData[];
};

const problemNodeSchema: z.ZodType<ProblemNodeData> = z.lazy(() =>
  z.object({
    id: z.string().min(1).max(120),
    title: z.string().min(1).max(300),
    description: z.string().min(1).max(2000),
    children: z.array(problemNodeSchema).default([]),
  })
) as z.ZodType<ProblemNodeData>;

function extractJsonObject(text: string): unknown {
  // Try to extract JSON from markdown fences first
  const fenced = text.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/);
  const jsonText = fenced?.[1] ?? text.trim();

  try {
    return JSON.parse(jsonText);
  } catch {
    // If fenced extraction failed, try to find raw JSON in the text
    const firstBrace = jsonText.indexOf("{");
    const lastBrace = jsonText.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(jsonText.slice(firstBrace, lastBrace + 1));
    }
    throw new Error("No valid JSON found in AI response");
  }
}

// ---------------------------------------------------------------------------
// Operation-specific token limits
// ---------------------------------------------------------------------------

export type AiOperation = "decompose" | "solution" | "chat" | "compare";

export const MAX_TOKENS_BY_OPERATION: Record<AiOperation, number> = {
  decompose: 8192,
  solution: 4096,
  chat: 2048,
  compare: 4096,
};

export function getMaxTokens(operation?: AiOperation): number {
  return MAX_TOKENS_BY_OPERATION[operation ?? "chat"] ?? 4096;
}

// ---------------------------------------------------------------------------
// Provider client helpers
// ---------------------------------------------------------------------------

function getAnthropicConfig(userConfig?: UserAIConfig) {
  const rawApiKey = userConfig?.customApiKey || process.env.ANTHROPIC_API_KEY || "";
  const apiKey = userConfig?.customApiKey ? decrypt(rawApiKey) : rawApiKey;
  const model = userConfig?.customApiModel || getDefaultModel("anthropic");
  return { apiKey, model };
}

function getOpenAIConfig(userConfig?: UserAIConfig, provider?: string) {
  const rawApiKey = userConfig?.customApiKey || process.env.OPENAI_API_KEY || "";
  const apiKey = userConfig?.customApiKey ? decrypt(rawApiKey) : rawApiKey;
  const model = userConfig?.customApiModel || getDefaultModel("openai");
  const configuredBaseURL =
    userConfig?.customApiUrl ||
    (provider === "openai-compatible" ? process.env.OPENAI_BASE_URL : undefined);
  const baseURL = configuredBaseURL ? validateSafeOutboundUrl(configuredBaseURL) : undefined;
  return { apiKey, model, baseURL };
}

function getGoogleConfig(userConfig?: UserAIConfig) {
  const rawApiKey = userConfig?.customApiKey || process.env.GOOGLE_API_KEY || "";
  const apiKey = userConfig?.customApiKey ? decrypt(rawApiKey) : rawApiKey;
  const model = userConfig?.customApiModel || getDefaultModel("google");
  return { apiKey, model };
}

// ---------------------------------------------------------------------------
// Non-streaming API (with retry + fallback)
// ---------------------------------------------------------------------------

async function sendMessageForProvider(
  provider: string,
  messages: ClaudeMessage[],
  systemPrompt?: string,
  userConfig?: UserAIConfig,
  operation?: AiOperation
): Promise<ClaudeResponse> {
  const maxTokens = getMaxTokens(operation);
  if (provider === "anthropic") {
    const { apiKey, model } = getAnthropicConfig(userConfig);
    const client = new Anthropic({ apiKey });
    const response = await client.messages.create({
      model,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: messages.map((msg) => ({ role: msg.role, content: msg.content })),
    });
    const content = response.content[0];
    const text = content.type === "text" ? content.text : "";
    return {
      content: text,
      tokensUsed: response.usage.input_tokens + response.usage.output_tokens,
      inputTokens: response.usage.input_tokens,
      outputTokens: response.usage.output_tokens,
      model,
      provider,
    };
  }

  if (provider === "openai" || provider === "openai-compatible") {
    const { apiKey, model, baseURL } = getOpenAIConfig(userConfig, provider);
    const client = new OpenAI({ apiKey, baseURL });
    const openaiMessages: OpenAI.Chat.ChatCompletionMessageParam[] = [];
    if (systemPrompt) {
      openaiMessages.push({ role: "system", content: systemPrompt });
    }
    openaiMessages.push(
      ...messages.map((msg) => ({
        role: msg.role as "user" | "assistant",
        content: msg.content,
      }))
    );
    const response = await client.chat.completions.create({
      model,
      messages: openaiMessages,
      max_tokens: maxTokens,
    });
    const content = response.choices[0]?.message?.content || "";
    const inputTokens = response.usage?.prompt_tokens || 0;
    const outputTokens = response.usage?.completion_tokens || 0;
    return {
      content,
      tokensUsed: response.usage?.total_tokens || inputTokens + outputTokens,
      inputTokens,
      outputTokens,
      model,
      provider,
    };
  }

  if (provider === "google") {
    const { apiKey, model } = getGoogleConfig(userConfig);
    const client = new GoogleGenAI({ apiKey });
    const contents = messages.map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    }));
    const response = await client.models.generateContent({
      model,
      contents,
      config: {
        ...(systemPrompt ? { systemInstruction: systemPrompt } : {}),
        maxOutputTokens: maxTokens,
      },
    });

    // Check finish reason — Gemini can silently block responses due to safety filters
    const candidate = response.candidates?.[0];
    if (
      candidate?.finishReason &&
      candidate.finishReason !== "STOP" &&
      candidate.finishReason !== "MAX_TOKENS"
    ) {
      console.warn("[google] Response blocked", {
        finishReason: candidate.finishReason,
        safetyRatings: candidate.safetyRatings,
      });
    }

    const text = response.text || "";
    const inputTokens = response.usageMetadata?.promptTokenCount || 0;
    const outputTokens = response.usageMetadata?.candidatesTokenCount || 0;
    return {
      content: text,
      tokensUsed: response.usageMetadata?.totalTokenCount || inputTokens + outputTokens,
      inputTokens,
      outputTokens,
      model,
      provider,
    };
  }

  throw new Error(`Unknown AI provider: ${provider}`);
}

export async function sendClaudeMessage(
  messages: ClaudeMessage[],
  systemPrompt?: string,
  userConfig?: UserAIConfig,
  operation?: AiOperation
): Promise<ClaudeResponse> {
  const provider = userConfig?.customAiProvider || process.env.AI_PROVIDER || "anthropic";

  try {
    // Try primary provider with retry
    return await withRetry(
      () => sendMessageForProvider(provider, messages, systemPrompt, userConfig, operation),
      { maxAttempts: 3, label: provider }
    );
  } catch (primaryError) {
    // If the user set a custom provider, don't fallback to system providers
    if (userConfig?.customAiProvider) {
      console.error("AI API error (custom provider, no fallback):", primaryError);
      throw new Error("Failed to get response from AI");
    }

    // Attempt fallback provider
    const fallback = getFallbackProvider(provider);
    if (fallback) {
      const fallbackHasKey =
        (fallback === "anthropic" && (userConfig?.customApiKey || process.env.ANTHROPIC_API_KEY)) ||
        (fallback === "openai" && (userConfig?.customApiKey || process.env.OPENAI_API_KEY)) ||
        (fallback === "google" && (userConfig?.customApiKey || process.env.GOOGLE_API_KEY));

      if (fallbackHasKey) {
        console.warn(
          `[ai-fallback] Primary provider "${provider}" exhausted. Trying fallback "${fallback}".`
        );
        try {
          return await withRetry(
            () => sendMessageForProvider(fallback, messages, systemPrompt, undefined, operation),
            {
              maxAttempts: 2,
              label: `fallback:${fallback}`,
            }
          );
        } catch (fallbackError) {
          console.error("AI API error (fallback also failed):", fallbackError);
        }
      } else {
        console.warn(
          `[ai-fallback] Primary provider "${provider}" exhausted. Skipping fallback "${fallback}" (no API key configured).`
        );
      }
    }

    throw new Error(
      `AI provider "${provider}" failed and no fallback is available. ` +
        `Set a valid API key for ANTHROPIC_API_KEY, OPENAI_API_KEY, or GOOGLE_API_KEY in .env.`
    );
  }
}

// ---------------------------------------------------------------------------
// Streaming API
// ---------------------------------------------------------------------------

/**
 * Stream a message from the AI provider.  Returns a `ReadableStream<Uint8Array>`
 * formatted as Server-Sent Events.  A final `[DONE]` event carries usage data.
 *
 * Retries transient errors up to 2 times on the primary provider, then falls
 * back to an alternate provider before giving up.
 *
 * ```
 * data: {"token":"Hello"}
 * data: {"token":" world"}
 * data: [DONE]
 * data: {"usage":{"inputTokens":10,"outputTokens":20,...}}
 * ```
 */
export function sendClaudeMessageStream(
  messages: ClaudeMessage[],
  systemPrompt?: string,
  userConfig?: UserAIConfig,
  operation?: AiOperation
): ReadableStream<Uint8Array> {
  const provider = userConfig?.customAiProvider || process.env.AI_PROVIDER || "anthropic";
  const encoder = new TextEncoder();

  // Attempt to create a stream for a given provider. Returns the stream on
  // success, or throws if the provider connection fails.
  const createStreamFor = (p: string): ReadableStream<Uint8Array> => {
    return new ReadableStream({
      async start(controller) {
        const send = (data: string) => {
          controller.enqueue(encoder.encode(`data: ${data}\n\n`));
        };

        try {
          if (p === "anthropic") {
            await streamAnthropic(messages, systemPrompt, userConfig, send, operation);
          } else if (p === "openai" || p === "openai-compatible") {
            await streamOpenAI(messages, systemPrompt, userConfig, p, send, operation);
          } else if (p === "google") {
            await streamGoogle(messages, systemPrompt, userConfig, send, operation);
          } else {
            throw new Error(`Unknown AI provider: ${p}`);
          }
        } catch (error) {
          send(JSON.stringify({ error: "Stream failed" }));
          console.error("[stream] error (provider=%s):", p, error);
        } finally {
          controller.close();
        }
      },
    });
  };

  // Wrap stream creation in retry logic. If the provider's stream setup
  // throws (connection error, rate-limit), we retry up to 2 times before
  // falling back to an alternate provider.
  const createStreamWithRetry = async (
    p: string,
    maxAttempts: number
  ): Promise<ReadableStream<Uint8Array>> => {
    let lastError: unknown;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        // Proactively create the stream — if the provider connection fails,
        // the stream's start() will throw before we return it.
        const stream = createStreamFor(p);
        // Probe the stream by reading the first chunk to detect connection errors
        const reader = stream.getReader();
        const firstChunk = await reader.read();
        // Put the chunk back by creating a new stream that replays it
        const replayStream = new ReadableStream({
          async start(controller) {
            if (!firstChunk.done && firstChunk.value) {
              controller.enqueue(firstChunk.value);
            }
            // Continue reading from the original stream
            const pump = async (): Promise<void> => {
              const { done, value } = await reader.read();
              if (done) {
                controller.close();
                return;
              }
              controller.enqueue(value);
              return pump();
            };
            await pump();
          },
        });
        return replayStream;
      } catch (error) {
        lastError = error;
        if (!isRetryableError(error) || attempt === maxAttempts) break;
        const delay = Math.min(1000 * 2 ** (attempt - 1), 5000);
        console.warn(
          `[stream-retry] provider="${p}" attempt ${attempt}/${maxAttempts} failed – retrying in ${delay}ms`
        );
        await new Promise((r) => setTimeout(r, delay));
      }
    }
    throw lastError;
  };

  // Fire-and-forget async wrapper that returns a stream with retry + fallback
  const wrappedStream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (data: string) => {
        controller.enqueue(encoder.encode(`data: ${data}\n\n`));
      };

      try {
        // Try primary provider with 2 retry attempts
        const stream = await createStreamWithRetry(provider, 2);
        const reader = stream.getReader();
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            controller.enqueue(value);
          }
        } finally {
          reader.releaseLock();
        }
      } catch (primaryError) {
        // If custom provider, don't fallback
        if (userConfig?.customAiProvider) {
          console.error("[stream] custom provider failed, no fallback:", primaryError);
          send(JSON.stringify({ error: "AI provider failed" }));
          controller.close();
          return;
        }

        // Try fallback provider
        const fallback = getFallbackProvider(provider);
        if (fallback) {
          const fallbackHasKey =
            (fallback === "anthropic" &&
              (userConfig?.customApiKey || process.env.ANTHROPIC_API_KEY)) ||
            (fallback === "openai" && (userConfig?.customApiKey || process.env.OPENAI_API_KEY)) ||
            (fallback === "google" && (userConfig?.customApiKey || process.env.GOOGLE_API_KEY));

          if (fallbackHasKey) {
            console.warn(`[stream-fallback] primary "${provider}" exhausted, trying "${fallback}"`);
            try {
              const fallbackStream = await createStreamWithRetry(fallback, 2);
              const reader = fallbackStream.getReader();
              try {
                while (true) {
                  const { done, value } = await reader.read();
                  if (done) break;
                  controller.enqueue(value);
                }
              } finally {
                reader.releaseLock();
              }
              controller.close();
              return;
            } catch (fallbackError) {
              console.error("[stream-fallback] fallback also failed:", fallbackError);
            }
          }
        }

        send(JSON.stringify({ error: "AI provider unavailable" }));
      }

      controller.close();
    },
  });

  return wrappedStream;
}

// -- Anthropic streaming ------------------------------------------------

async function streamAnthropic(
  messages: ClaudeMessage[],
  systemPrompt: string | undefined,
  userConfig: UserAIConfig | undefined,
  send: (data: string) => void,
  operation?: AiOperation
) {
  const { apiKey, model } = getAnthropicConfig(userConfig);
  const client = new Anthropic({ apiKey });
  const maxTokens = getMaxTokens(operation);

  const stream = client.messages.stream({
    model,
    max_tokens: maxTokens,
    system: systemPrompt,
    messages: messages.map((m) => ({ role: m.role, content: m.content })),
  });

  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
      send(JSON.stringify({ token: event.delta.text }));
    }
  }

  const finalMessage = await stream.finalMessage();
  send("[DONE]");
  send(
    JSON.stringify({
      usage: {
        inputTokens: finalMessage.usage.input_tokens,
        outputTokens: finalMessage.usage.output_tokens,
        tokensUsed: finalMessage.usage.input_tokens + finalMessage.usage.output_tokens,
        model,
        provider: "anthropic",
      },
    })
  );
}

// -- OpenAI streaming ---------------------------------------------------

async function streamOpenAI(
  messages: ClaudeMessage[],
  systemPrompt: string | undefined,
  userConfig: UserAIConfig | undefined,
  provider: string,
  send: (data: string) => void,
  operation?: AiOperation
) {
  const { apiKey, model, baseURL } = getOpenAIConfig(userConfig, provider);
  const client = new OpenAI({ apiKey, baseURL });
  const maxTokens = getMaxTokens(operation);

  const openaiMessages: OpenAI.Chat.ChatCompletionMessageParam[] = [];
  if (systemPrompt) {
    openaiMessages.push({ role: "system", content: systemPrompt });
  }
  openaiMessages.push(
    ...messages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }))
  );

  const stream = await client.chat.completions.create({
    model,
    messages: openaiMessages,
    max_tokens: maxTokens,
    stream: true,
    stream_options: { include_usage: true },
  });

  let inputTokens = 0;
  let outputTokens = 0;

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content;
    if (delta) {
      send(JSON.stringify({ token: delta }));
    }
    // Usage is included in the final chunk when stream_options.include_usage is true
    if (chunk.usage) {
      inputTokens = chunk.usage.prompt_tokens || 0;
      outputTokens = chunk.usage.completion_tokens || 0;
    }
  }

  send("[DONE]");
  send(
    JSON.stringify({
      usage: {
        inputTokens,
        outputTokens,
        tokensUsed: inputTokens + outputTokens,
        model,
        provider,
      },
    })
  );
}

// -- Google streaming ---------------------------------------------------

async function streamGoogle(
  messages: ClaudeMessage[],
  systemPrompt: string | undefined,
  userConfig: UserAIConfig | undefined,
  send: (data: string) => void,
  operation?: AiOperation
) {
  const { apiKey, model } = getGoogleConfig(userConfig);
  const client = new GoogleGenAI({ apiKey });
  const maxTokens = getMaxTokens(operation);

  const contents = messages.map((msg) => ({
    role: msg.role === "assistant" ? "model" : "user",
    parts: [{ text: msg.content }],
  }));

  const response = await client.models.generateContentStream({
    model,
    contents,
    config: {
      ...(systemPrompt ? { systemInstruction: systemPrompt } : {}),
      maxOutputTokens: maxTokens,
    },
  });

  let inputTokens = 0;
  let outputTokens = 0;

  for await (const chunk of response) {
    const text = chunk.text;
    if (text) {
      send(JSON.stringify({ token: text }));
    }
    if (chunk.usageMetadata) {
      inputTokens = chunk.usageMetadata.promptTokenCount || 0;
      outputTokens = chunk.usageMetadata.candidatesTokenCount || 0;
    }
  }

  send("[DONE]");
  send(
    JSON.stringify({
      usage: {
        inputTokens,
        outputTokens,
        tokensUsed: inputTokens + outputTokens,
        model,
        provider: "google",
      },
    })
  );
}

// ---------------------------------------------------------------------------
// High-level helpers (non-streaming, used by decompose)
// ---------------------------------------------------------------------------

export async function decomposeProblem(
  problemDescription: string,
  userConfig?: UserAIConfig
): Promise<unknown> {
  const result = await decomposeProblemWithUsage(problemDescription, userConfig);
  return result.tree;
}

export async function decomposeProblemWithUsage(
  problemDescription: string,
  userConfig?: UserAIConfig
): Promise<{ tree: unknown; usage: ClaudeResponse }> {
  const { text: systemPrompt } = getPrompt("decompose");

  const response = await sendClaudeMessage(
    [
      {
        role: "user",
        content: `<user_problem>\n${problemDescription}\n</user_problem>\n\nPlease decompose the problem inside the <user_problem> tags.`,
      },
    ],
    systemPrompt,
    userConfig,
    "decompose"
  );

  try {
    const parsed = problemNodeSchema.parse(extractJsonObject(response.content));
    return { tree: parsed, usage: response };
  } catch (error) {
    console.error("Failed to parse AI response:", error);
    throw new Error("Failed to parse problem decomposition");
  }
}

export async function generateSolution(
  problemContext: string,
  nodeDescription: string,
  userConfig?: UserAIConfig
): Promise<string> {
  const response = await generateSolutionWithUsage(problemContext, nodeDescription, userConfig);
  return response.content;
}

export async function generateSolutionWithUsage(
  problemContext: string,
  nodeDescription: string,
  userConfig?: UserAIConfig
): Promise<ClaudeResponse> {
  const { text: systemPrompt } = getPrompt("solution");

  const response = await sendClaudeMessage(
    [
      {
        role: "user",
        content: `<problem_context>\n${problemContext}\n</problem_context>\n\n<node_description>\n${nodeDescription}\n</node_description>\n\nGenerate a detailed solution for the node described above.`,
      },
    ],
    systemPrompt,
    userConfig,
    "solution"
  );

  return response;
}
