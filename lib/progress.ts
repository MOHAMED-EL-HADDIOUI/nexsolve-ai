import type { ProblemNode, ProgressMetrics } from "@/types";

function collectAllNodes(node: ProblemNode, acc: ProblemNode[] = []): ProblemNode[] {
  acc.push(node);
  if (node.children) {
    for (const child of node.children) {
      collectAllNodes(child, acc);
    }
  }
  return acc;
}

export function calculateProgress(root: ProblemNode): ProgressMetrics {
  const nodes = collectAllNodes(root);
  const total = nodes.length;

  let completed = 0;
  let inProgress = 0;
  let blocked = 0;

  for (const node of nodes) {
    const status = node.status ?? "TODO";
    if (status === "COMPLETED") completed++;
    else if (status === "IN_PROGRESS") inProgress++;
    else if (status === "BLOCKED") blocked++;
  }

  const todo = total - completed - inProgress - blocked;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  return { total, completed, inProgress, blocked, todo, percentage };
}

export function findNodeById(root: ProblemNode, id: string): ProblemNode | null {
  if (root.id === id) return root;
  if (root.children) {
    for (const child of root.children) {
      const found = findNodeById(child, id);
      if (found) return found;
    }
  }
  return null;
}

export function updateNodeInTree(
  root: ProblemNode,
  nodeId: string,
  patch: Partial<ProblemNode>
): ProblemNode {
  if (root.id === nodeId) {
    return { ...root, ...patch };
  }
  if (!root.children) return root;
  return {
    ...root,
    children: root.children.map((child) => updateNodeInTree(child, nodeId, patch)),
  };
}
