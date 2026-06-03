import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { validateSafeOutboundUrl } from "@/lib/url-security";
import { decrypt } from "@/lib/encryption";
import { withRetry, getFallbackProvider } from "@/lib/ai-retry";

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

const problemNodeSchema: z.ZodType<{
  id: string;
  title: string;
  description: string;
  children: Array<{
    id: string;
    title: string;
    description: string;
    children: unknown[];
  }>;
}> = z.lazy(() =>
  z.object({
    id: z.string().min(1).max(120),
    title: z.string().min(1).max(300),
    description: z.string().min(1).max(2000),
    children: z.array(problemNodeSchema).default([]),
  })
) as z.ZodType<any>;

function extractJsonObject(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/);
  const jsonText = fenced?.[1] ?? text.trim();
  return JSON.parse(jsonText);
}

// ---------------------------------------------------------------------------
// Provider client helpers
// ---------------------------------------------------------------------------

function getAnthropicConfig(userConfig?: UserAIConfig) {
  const rawApiKey = userConfig?.customApiKey || process.env.ANTHROPIC_API_KEY || "";
  const apiKey = userConfig?.customApiKey ? decrypt(rawApiKey) : rawApiKey;
  const model = userConfig?.customApiModel || process.env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514";
  return { apiKey, model };
}

function getOpenAIConfig(userConfig?: UserAIConfig, provider?: string) {
  const rawApiKey = userConfig?.customApiKey || process.env.OPENAI_API_KEY || "";
  const apiKey = userConfig?.customApiKey ? decrypt(rawApiKey) : rawApiKey;
  const model = userConfig?.customApiModel || process.env.OPENAI_MODEL || "gpt-4-turbo-preview";
  const configuredBaseURL =
    userConfig?.customApiUrl ||
    (provider === "openai-compatible" ? process.env.OPENAI_BASE_URL : undefined);
  const baseURL = configuredBaseURL
    ? validateSafeOutboundUrl(configuredBaseURL, {
        allowLocalhost: process.env.NODE_ENV !== "production",
      })
    : undefined;
  return { apiKey, model, baseURL };
}

function getGoogleConfig(userConfig?: UserAIConfig) {
  const rawApiKey = userConfig?.customApiKey || process.env.GOOGLE_API_KEY || "";
  const apiKey = userConfig?.customApiKey ? decrypt(rawApiKey) : rawApiKey;
  const model = userConfig?.customApiModel || process.env.GOOGLE_MODEL || "gemini-2.5-flash";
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
): Promise<ClaudeResponse> {
  if (provider === "anthropic") {
    const { apiKey, model } = getAnthropicConfig(userConfig);
    const client = new Anthropic({ apiKey });
    const response = await client.messages.create({
      model,
      max_tokens: 4096,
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
      })),
    );
    const response = await client.chat.completions.create({
      model,
      messages: openaiMessages,
      max_tokens: 4096,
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
      config: systemPrompt ? { systemInstruction: systemPrompt } : undefined,
    });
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
): Promise<ClaudeResponse> {
  const provider = userConfig?.customAiProvider || process.env.AI_PROVIDER || "anthropic";

  try {
    // Try primary provider with retry
    return await withRetry(
      () => sendMessageForProvider(provider, messages, systemPrompt, userConfig),
      { maxAttempts: 3, label: provider },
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
      console.warn(`[ai-fallback] Primary provider "${provider}" exhausted. Trying fallback "${fallback}".`);
      try {
        return await withRetry(
          () => sendMessageForProvider(fallback, messages, systemPrompt),
          { maxAttempts: 2, label: `fallback:${fallback}` },
        );
      } catch (fallbackError) {
        console.error("AI API error (fallback also failed):", fallbackError);
      }
    }

    throw new Error("Failed to get response from AI");
  }
}

// ---------------------------------------------------------------------------
// Streaming API
// ---------------------------------------------------------------------------

/**
 * Stream a message from the AI provider.  Returns a `ReadableStream<Uint8Array>`
 * formatted as Server-Sent Events.  A final `[DONE]` event carries usage data.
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
): ReadableStream<Uint8Array> {
  const provider = userConfig?.customAiProvider || process.env.AI_PROVIDER || "anthropic";
  const encoder = new TextEncoder();

  return new ReadableStream({
    async start(controller) {
      const send = (data: string) => {
        controller.enqueue(encoder.encode(`data: ${data}\n\n`));
      };

      try {
        if (provider === "anthropic") {
          await streamAnthropic(messages, systemPrompt, userConfig, send);
        } else if (provider === "openai" || provider === "openai-compatible") {
          await streamOpenAI(messages, systemPrompt, userConfig, provider, send);
        } else if (provider === "google") {
          await streamGoogle(messages, systemPrompt, userConfig, send);
        } else {
          throw new Error(`Unknown AI provider: ${provider}`);
        }
      } catch (error) {
        send(JSON.stringify({ error: "Stream failed" }));
        console.error("[stream] error:", error);
      } finally {
        controller.close();
      }
    },
  });
}

// -- Anthropic streaming ------------------------------------------------

async function streamAnthropic(
  messages: ClaudeMessage[],
  systemPrompt: string | undefined,
  userConfig: UserAIConfig | undefined,
  send: (data: string) => void,
) {
  const { apiKey, model } = getAnthropicConfig(userConfig);
  const client = new Anthropic({ apiKey });

  const stream = client.messages.stream({
    model,
    max_tokens: 4096,
    system: systemPrompt,
    messages: messages.map((m) => ({ role: m.role, content: m.content })),
  });

  for await (const event of stream) {
    if (
      event.type === "content_block_delta" &&
      event.delta.type === "text_delta"
    ) {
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
    }),
  );
}

// -- OpenAI streaming ---------------------------------------------------

async function streamOpenAI(
  messages: ClaudeMessage[],
  systemPrompt: string | undefined,
  userConfig: UserAIConfig | undefined,
  provider: string,
  send: (data: string) => void,
) {
  const { apiKey, model, baseURL } = getOpenAIConfig(userConfig, provider);
  const client = new OpenAI({ apiKey, baseURL });

  const openaiMessages: OpenAI.Chat.ChatCompletionMessageParam[] = [];
  if (systemPrompt) {
    openaiMessages.push({ role: "system", content: systemPrompt });
  }
  openaiMessages.push(
    ...messages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
  );

  const stream = await client.chat.completions.create({
    model,
    messages: openaiMessages,
    max_tokens: 4096,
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
    }),
  );
}

// -- Google streaming ---------------------------------------------------

async function streamGoogle(
  messages: ClaudeMessage[],
  systemPrompt: string | undefined,
  userConfig: UserAIConfig | undefined,
  send: (data: string) => void,
) {
  const { apiKey, model } = getGoogleConfig(userConfig);
  const client = new GoogleGenAI({ apiKey });

  const contents = messages.map((msg) => ({
    role: msg.role === "assistant" ? "model" : "user",
    parts: [{ text: msg.content }],
  }));

  const response = await client.models.generateContentStream({
    model,
    contents,
    config: systemPrompt ? { systemInstruction: systemPrompt } : undefined,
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
    }),
  );
}

// ---------------------------------------------------------------------------
// High-level helpers (non-streaming, used by decompose)
// ---------------------------------------------------------------------------

export async function decomposeProblem(problemDescription: string, userConfig?: UserAIConfig): Promise<unknown> {
  const result = await decomposeProblemWithUsage(problemDescription, userConfig);
  return result.tree;
}

export async function decomposeProblemWithUsage(
  problemDescription: string,
  userConfig?: UserAIConfig,
): Promise<{ tree: unknown; usage: ClaudeResponse }> {
  const systemPrompt = `You are an expert problem-solving AI. Your task is to break down complex problems into a structured tree of sub-problems.

Return ONLY a valid JSON object with this structure:
{
  "id": "root",
  "title": "Main Problem Title",
  "description": "Brief description",
  "children": [
    {
      "id": "unique-id",
      "title": "Sub-problem title",
      "description": "Description",
      "children": []
    }
  ]
}

Break down the problem into 3-7 main sub-problems, and each sub-problem into 2-4 smaller components if needed. Keep it actionable and specific.`;

  const response = await sendClaudeMessage(
    [
      {
        role: "user",
        content: `Please decompose this problem:\n\n${problemDescription}`,
      },
    ],
    systemPrompt,
    userConfig,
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
  userConfig?: UserAIConfig,
): Promise<string> {
  const response = await generateSolutionWithUsage(problemContext, nodeDescription, userConfig);
  return response.content;
}

export async function generateSolutionWithUsage(
  problemContext: string,
  nodeDescription: string,
  userConfig?: UserAIConfig,
): Promise<ClaudeResponse> {
  const systemPrompt = `You are an expert problem solver. Generate practical, actionable solutions with clear steps and recommendations.`;

  const response = await sendClaudeMessage(
    [
      {
        role: "user",
        content: `Context: ${problemContext}\n\nGenerate a detailed solution for: ${nodeDescription}`,
      },
    ],
    systemPrompt,
    userConfig,
  );

  return response;
}
