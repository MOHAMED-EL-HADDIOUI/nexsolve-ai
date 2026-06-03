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
