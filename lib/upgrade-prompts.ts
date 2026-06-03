// Canonical upgrade copy for every gated feature.
//
// Look up by id from a UI gate so the message stays consistent across
// callers and product/copy can be edited in one place.

export type UpgradePromptId =
  | "ai_credits_exhausted"
  | "ai_monthly_budget"
  | "free_problem_limit"
  | "attachment_size"
  | "attachment_count"
  | "team_workspace"
  | "team_invite"
  | "ai_chat"
  | "ai_compare"
  | "custom_prompts"
  | "api_access"
  | "annual_savings";

export type UpgradeRequiredTier = "PRO" | "ENTERPRISE";

export interface UpgradePrompt {
  readonly id: UpgradePromptId;
  readonly title: string;
  readonly body: string;
  readonly requiredTier: UpgradeRequiredTier;
  /** Stable analytics event name */
  readonly eventName: string;
}

export const UPGRADE_PROMPTS: Record<UpgradePromptId, UpgradePrompt> = {
  ai_credits_exhausted: {
    id: "ai_credits_exhausted",
    title: "Out of AI credits",
    body: "You've used all your monthly AI credits. Upgrade to Pro for unlimited AI generations, or buy a credit pack.",
    requiredTier: "PRO",
    eventName: "upgrade_prompt_credits",
  },
  ai_monthly_budget: {
    id: "ai_monthly_budget",
    title: "Monthly AI budget reached",
    body: "Your team has used its full monthly AI budget. Upgrade to Enterprise for higher limits, or wait for next month.",
    requiredTier: "ENTERPRISE",
    eventName: "upgrade_prompt_budget",
  },
  free_problem_limit: {
    id: "free_problem_limit",
    title: "Free plan limit reached",
    body: "Free accounts get 3 problems per month. Pro unlocks unlimited problems, attachments, and AI chat.",
    requiredTier: "PRO",
    eventName: "upgrade_prompt_problem_limit",
  },
  attachment_size: {
    id: "attachment_size",
    title: "File too large",
    body: "Free uploads max out at 2 MB. Pro raises the limit to 10 MB per file.",
    requiredTier: "PRO",
    eventName: "upgrade_prompt_attachment_size",
  },
  attachment_count: {
    id: "attachment_count",
    title: "Attachment limit reached",
    body: "Free accounts can attach 2 files per node. Pro unlocks unlimited attachments.",
    requiredTier: "PRO",
    eventName: "upgrade_prompt_attachment_count",
  },
  team_workspace: {
    id: "team_workspace",
    title: "Teams are Enterprise",
    body: "Shared workspaces, role-based access, and team analytics are part of the Enterprise plan.",
    requiredTier: "ENTERPRISE",
    eventName: "upgrade_prompt_team",
  },
  team_invite: {
    id: "team_invite",
    title: "Invite teammates",
    body: "Inviting collaborators is an Enterprise feature. Upgrade to add up to 50 seats.",
    requiredTier: "ENTERPRISE",
    eventName: "upgrade_prompt_team_invite",
  },
  ai_chat: {
    id: "ai_chat",
    title: "Refine with AI",
    body: "Iterative AI chat (\"make it more specific\", \"add risks\", etc.) is a Pro feature.",
    requiredTier: "PRO",
    eventName: "upgrade_prompt_chat",
  },
  ai_compare: {
    id: "ai_compare",
    title: "Compare AI approaches",
    body: "Generating multiple alternative approaches in parallel is a Pro feature.",
    requiredTier: "PRO",
    eventName: "upgrade_prompt_compare",
  },
  custom_prompts: {
    id: "custom_prompts",
    title: "Custom AI prompts",
    body: "Team-wide custom system prompts and decomposition strategies are Enterprise-only.",
    requiredTier: "ENTERPRISE",
    eventName: "upgrade_prompt_custom_prompts",
  },
  api_access: {
    id: "api_access",
    title: "REST API access",
    body: "The Enterprise plan includes API keys, webhooks, and the documented v1 REST API.",
    requiredTier: "ENTERPRISE",
    eventName: "upgrade_prompt_api",
  },
  annual_savings: {
    id: "annual_savings",
    title: "Save 20% with annual billing",
    body: "Switch your subscription to annual and save 20% over monthly.",
    requiredTier: "PRO",
    eventName: "upgrade_prompt_annual",
  },
} as const;

export function getUpgradePrompt(id: UpgradePromptId): UpgradePrompt {
  return UPGRADE_PROMPTS[id];
}
