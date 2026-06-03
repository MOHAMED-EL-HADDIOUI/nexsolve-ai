import { describe, it, expect } from "vitest";
import { calculateProgress, findNodeById, updateNodeInTree } from "../../lib/progress";
import type { ProblemNode } from "../../types";

const makeTree = (): ProblemNode => ({
  id: "root",
  title: "Root",
  description: "Root problem",
  status: "IN_PROGRESS",
  children: [
    {
      id: "child-1",
      title: "Child 1",
      description: "First child",
      status: "COMPLETED",
      children: [
        { id: "leaf-1a", title: "Leaf 1a", description: "A leaf", status: "COMPLETED" },
        { id: "leaf-1b", title: "Leaf 1b", description: "Another leaf", status: "TODO" },
      ],
    },
    {
      id: "child-2",
      title: "Child 2",
      description: "Second child",
      status: "BLOCKED",
    },
  ],
});

describe("calculateProgress", () => {
  it("returns correct counts for mixed-status tree", () => {
    const tree = makeTree();
    const result = calculateProgress(tree);
    expect(result.total).toBe(5);
    expect(result.completed).toBe(2);
    expect(result.inProgress).toBe(1);
    expect(result.blocked).toBe(1);
    expect(result.todo).toBe(1);
    expect(result.percentage).toBe(40);
  });

  it("returns 100% for all-completed tree", () => {
    const tree: ProblemNode = {
      id: "root",
      title: "Root",
      description: "",
      status: "COMPLETED",
      children: [
        { id: "a", title: "A", description: "", status: "COMPLETED" },
      ],
    };
    const result = calculateProgress(tree);
    expect(result.percentage).toBe(100);
    expect(result.total).toBe(2);
    expect(result.completed).toBe(2);
  });

  it("counts missing status as TODO", () => {
    const tree: ProblemNode = {
      id: "root",
      title: "Root",
      description: "",
    };
    const result = calculateProgress(tree);
    expect(result.todo).toBe(1);
    expect(result.percentage).toBe(0);
  });

  it("returns 0% for empty tree with no status", () => {
    const tree: ProblemNode = {
      id: "root",
      title: "Root",
      description: "",
      children: [],
    };
    const result = calculateProgress(tree);
    expect(result.percentage).toBe(0);
  });
});

describe("findNodeById", () => {
  it("finds root node", () => {
    const tree = makeTree();
    const node = findNodeById(tree, "root");
    expect(node?.id).toBe("root");
  });

  it("finds deeply nested leaf", () => {
    const tree = makeTree();
    const node = findNodeById(tree, "leaf-1a");
    expect(node?.id).toBe("leaf-1a");
  });

  it("returns null for non-existent id", () => {
    const tree = makeTree();
    const node = findNodeById(tree, "nonexistent");
    expect(node).toBeNull();
  });
});

describe("updateNodeInTree", () => {
  it("updates status on nested node without mutating original", () => {
    const tree = makeTree();
    const updated = updateNodeInTree(tree, "leaf-1b", { status: "COMPLETED" });
    const leaf = findNodeById(updated, "leaf-1b");
    expect(leaf?.status).toBe("COMPLETED");
    // Original unchanged
    const original = findNodeById(tree, "leaf-1b");
    expect(original?.status).toBe("TODO");
  });

  it("updates root node", () => {
    const tree = makeTree();
    const updated = updateNodeInTree(tree, "root", { status: "COMPLETED" });
    expect(updated.status).toBe("COMPLETED");
  });
});
