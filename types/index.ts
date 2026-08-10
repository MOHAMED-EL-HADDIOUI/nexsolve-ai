export type NodeStatus = "TODO" | "IN_PROGRESS" | "COMPLETED" | "BLOCKED";

export interface ProblemNode {
  id: string;
  title: string;
  description: string;
  children?: ProblemNode[];
  status?: NodeStatus;
  completedAt?: string | null;
}

export interface ProblemTree {
  id: string;
  title: string;
  description: string;
  children: ProblemNode[];
}

export interface Solution {
  id: string;
  problemId: string;
  nodeId: string;
  content: string;
  version: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Comment {
  id: string;
  problemId: string;
  userId: string;
  nodeId?: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  user: {
    name: string | null;
    image: string | null;
  };
}

export type SubscriptionTier = "FREE" | "PRO" | "ENTERPRISE";
export type ProblemStatus = "DRAFT" | "IN_PROGRESS" | "SOLVED" | "ARCHIVED";
export type TeamRole = "OWNER" | "EDITOR" | "VIEWER";

export interface ProgressMetrics {
  total: number;
  completed: number;
  inProgress: number;
  blocked: number;
  todo: number;
  percentage: number;
}

export interface ActivityLogEntry {
  id: string;
  nodeId: string;
  userId: string;
  type: string;
  metadata: Record<string, unknown>;
  createdAt: string;
  user: { name: string | null; image: string | null };
}

/** Flattened problem node for select/option UIs */
export interface NodeOption {
  id: string;
  title: string;
  description?: string;
  depth: number;
}

/** AI chat message */
export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

/** Solution variant for comparison */
export interface SolutionVariant {
  id?: string;
  approach: string;
  content: {
    title: string;
    summary: string;
    pros: string[];
    cons: string[];
    steps: string[];
  };
  selectedAt?: string | null;
}

/** Shared problem (public view) */
export interface SharedProblem {
  id: string;
  title: string;
  description: string;
  status: string;
  treeData: ProblemNode;
  solutions: Solution[];
  createdAt: string;
  updatedAt: string;
  author: {
    name: string | null;
    image: string | null;
  };
}

/** Team member (frontend view) */
export interface TeamMemberView {
  role: TeamRole;
  user: { id: string; name: string | null; email: string; image: string | null };
}

/** Team (frontend view) */
export interface TeamView {
  id: string;
  name: string;
  members: TeamMemberView[];
  _count: { problems: number };
}

/** Custom prompt (frontend view) */
export interface CustomPromptView {
  id: string;
  name: string;
  description?: string | null;
  promptText: string;
  category: "decompose" | "solution" | "chat" | "general";
  createdAt: string;
}

/** API key (frontend view) */
export interface ApiKeyView {
  id: string;
  name: string;
  keyPrefix: string;
  scopes: string[];
  lastUsedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}

/** Analytics data point */
export interface ChartDataPoint {
  date: string;
  count: number;
}

/** Problem workspace (frontend view) */
export interface ProblemWorkspace {
  id: string;
  title: string;
  description: string;
  status: string;
  shareToken?: string | null;
  isPublic?: boolean;
  treeData: ProblemNode;
  solutions: Array<{
    id: string;
    nodeId: string;
    content: string;
    version: number;
  }>;
}

/** Analytics dashboard data */
export interface AnalyticsData {
  problemsCreated: {
    total: number;
    last7d: number;
    last30d: number;
    chart: ChartDataPoint[];
  };
  solutionsGenerated: { total: number; last30d: number };
  aiTokensUsed: { total: number; thisMonth: number };
  nodesCompleted: number;
  streakDays: number;
}
