import type { ProblemNode } from "../../types";

let _id = 0;
const nextId = () => `test-${++_id}`;

export function makeUser(overrides?: Partial<Record<string, unknown>>) {
  return {
    id: nextId(),
    name: "Test User",
    email: `user-${nextId()}@example.com`,
    image: null,
    password: "$2b$10$hashedpassword",
    customAiProvider: null,
    customApiKey: null,
    customApiUrl: null,
    customApiModel: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

export function makeProblemNode(overrides?: Partial<ProblemNode>): ProblemNode {
  const id = nextId();
  return {
    id,
    title: `Sub-problem ${id}`,
    description: `Description for node ${id}`,
    status: "TODO",
    children: [],
    ...overrides,
  };
}

export function makeProblemTree(depth = 2, breadth = 3): ProblemNode {
  const root: ProblemNode = {
    id: "root",
    title: "Root Problem",
    description: "The main problem",
    status: "IN_PROGRESS",
    children: [],
  };

  if (depth > 0) {
    root.children = Array.from({ length: breadth }, (_, i) => {
      const node = makeProblemNode({ id: `level1-${i}` });
      if (depth > 1) {
        node.children = Array.from({ length: 2 }, (_, j) =>
          makeProblemNode({ id: `level2-${i}-${j}`, children: [] })
        );
      }
      return node;
    });
  }

  return root;
}

export function makeProblem(overrides?: Partial<Record<string, unknown>>) {
  const id = nextId();
  return {
    id,
    title: `Test Problem ${id}`,
    description: "A test problem description",
    status: "DRAFT",
    treeData: makeProblemTree(),
    userId: nextId(),
    teamId: null,
    shareToken: null,
    isPublic: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

export function makeComment(overrides?: Partial<Record<string, unknown>>) {
  const id = nextId();
  return {
    id,
    problemId: nextId(),
    userId: nextId(),
    nodeId: null,
    parentId: null,
    content: "This is a test comment",
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    ...overrides,
  };
}

export function makeTemplate(overrides?: Partial<Record<string, unknown>>) {
  const id = nextId();
  return {
    id,
    title: `Template ${id}`,
    description: "A test template",
    category: "Business",
    structure: makeProblemTree(1, 2),
    isOfficial: false,
    authorId: null,
    usageCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}
