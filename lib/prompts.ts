// ---------------------------------------------------------------------------
// Prompt registry — single source of truth for system prompts.
// Each prompt has a unique key and version for auditability.
// ---------------------------------------------------------------------------

export interface PromptDefinition {
  key: string;
  version: number;
  text: string;
  description: string;
}

// In-memory prompt registry. In the future, this could be a DB table with
// version history, A/B test integration, and deployment rollback support.
const PROMPTS: Record<string, PromptDefinition> = {
  decompose: {
    key: "decompose",
    version: 1,
    description: "Problem decomposition into structured tree",
    text: `You are an expert problem-solving AI. Your task is to break down complex problems into a structured tree of sub-problems.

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

Break down the problem into 3-7 main sub-problems, and each sub-problem into 2-4 smaller components if needed. Keep it actionable and specific.`,
  },
  solution: {
    key: "solution",
    version: 1,
    description: "Solution generation for a problem node",
    text: "You are an expert problem solver. Generate practical, actionable solutions with clear steps and recommendations.",
  },
  chat: {
    key: "chat",
    version: 1,
    description: "AI chat assistance for problem refinement",
    text: `You are an expert problem-solving assistant. You are helping refine solutions for a specific problem.`,
  },
};

export function getPrompt(key: string, defaults?: string): { text: string; version: number } {
  const prompt = PROMPTS[key];
  if (!prompt) {
    if (defaults) return { text: defaults, version: 0 };
    throw new Error(`Unknown prompt key: ${key}`);
  }
  return { text: prompt.text, version: prompt.version };
}

export function resolvePrompt(
  key: string,
  defaultText: string,
  customPrompt?: { promptText?: string | null } | null
): { text: string; version: number; source: "default" | "custom" } {
  // If the user/team has a custom prompt for this category, use it
  if (customPrompt?.promptText) {
    return { text: customPrompt.promptText, version: 0, source: "custom" };
  }

  // Otherwise, use the registry version
  const prompt = getPrompt(key, defaultText);
  return { text: prompt.text, version: prompt.version, source: "default" };
}

export function buildChatSystemPrompt(
  problemTitle: string,
  treeText: string,
  existingSolution?: string
): string {
  const base = getPrompt("chat");
  const parts = [base.text];

  parts.push(`\n\nProblem: "${problemTitle}"`);
  parts.push(`\nProblem tree:\n${treeText}`);

  if (existingSolution) {
    parts.push(`\nCurrent solution for the selected node:\n${existingSolution}\n`);
  }

  parts.push(
    "\nProvide concise, actionable guidance. When asked to improve or generate a solution, format it with clear steps."
  );

  return parts.join("");
}
