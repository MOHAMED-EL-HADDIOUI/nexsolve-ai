import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST, GET } from "@/app/api/comments/route";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";

// Mock dependencies
vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    comment: {
      create: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
    },
    problem: {
      findFirst: vi.fn(),
    },
    user: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
    },
    mention: {
      createMany: vi.fn(),
    },
    notification: {
      createMany: vi.fn(),
      create: vi.fn(),
    },
  },
}));

describe("POST /api/comments", () => {
  const mockSession = {
    user: {
      id: "user-123",
      name: "Test User",
      email: "test@example.com",
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (getServerSession as any).mockResolvedValue(mockSession);
  });

  it("should return 401 if user is not authenticated", async () => {
    (getServerSession as any).mockResolvedValue(null);

    const req = new NextRequest("http://localhost:3000/api/comments", {
      method: "POST",
      body: JSON.stringify({
        problemId: "problem-123",
        content: "Test comment",
      }),
    });

    const response = await POST(req);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.error).toBe("Unauthorized");
  });

  it("should return 400 if content is missing", async () => {
    const req = new NextRequest("http://localhost:3000/api/comments", {
      method: "POST",
      body: JSON.stringify({
        problemId: "problem-123",
      }),
    });

    const response = await POST(req);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("Invalid input");
  });

  it("should return 400 if content exceeds 2000 characters", async () => {
    const longContent = "a".repeat(2001);

    const req = new NextRequest("http://localhost:3000/api/comments", {
      method: "POST",
      body: JSON.stringify({
        problemId: "problem-123",
        content: longContent,
      }),
    });

    const response = await POST(req);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("Invalid input");
  });

  it("should return 404 if problem not found or access denied", async () => {
    (prisma.problem.findFirst as any).mockResolvedValue(null);

    const req = new NextRequest("http://localhost:3000/api/comments", {
      method: "POST",
      body: JSON.stringify({
        problemId: "problem-123",
        content: "Test comment",
      }),
    });

    const response = await POST(req);
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.error).toBe("Problem not found or access denied");
  });

  it("should create comment successfully", async () => {
    const mockProblem = { id: "problem-123", userId: "user-123" };
    const mockComment = {
      id: "comment-123",
      content: "Test comment",
      problemId: "problem-123",
      userId: "user-123",
      createdAt: new Date(),
      updatedAt: new Date(),
      user: {
        id: "user-123",
        name: "Test User",
        email: "test@example.com",
        image: null,
      },
    };

    (prisma.problem.findFirst as any).mockResolvedValue(mockProblem);
    (prisma.comment.create as any).mockResolvedValue(mockComment);
    (prisma.user.findMany as any).mockResolvedValue([]);

    const req = new NextRequest("http://localhost:3000/api/comments", {
      method: "POST",
      body: JSON.stringify({
        problemId: "problem-123",
        content: "Test comment",
      }),
    });

    const response = await POST(req);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.id).toBe("comment-123");
    expect(data.content).toBe("Test comment");
  });

  it("should create mentions when @username is in content", async () => {
    const mockProblem = { id: "problem-123", userId: "user-123" };
    const mockComment = {
      id: "comment-123",
      content: "Hey @john, check this out",
      problemId: "problem-123",
      userId: "user-123",
      createdAt: new Date(),
      updatedAt: new Date(),
      user: {
        id: "user-123",
        name: "Test User",
        email: "test@example.com",
        image: null,
      },
    };
    const mockMentionedUser = {
      id: "user-456",
      name: "john",
    };

    (prisma.problem.findFirst as any).mockResolvedValue(mockProblem);
    (prisma.comment.create as any).mockResolvedValue(mockComment);
    (prisma.user.findMany as any).mockResolvedValue([mockMentionedUser]);
    (prisma.user.findUnique as any).mockResolvedValue({ name: "Test User" });

    const req = new NextRequest("http://localhost:3000/api/comments", {
      method: "POST",
      body: JSON.stringify({
        problemId: "problem-123",
        content: "Hey @john, check this out",
      }),
    });

    const response = await POST(req);

    expect(response.status).toBe(201);
    expect(prisma.mention.createMany).toHaveBeenCalled();
    expect(prisma.notification.createMany).toHaveBeenCalled();
  });
});

describe("GET /api/comments", () => {
  const mockSession = {
    user: {
      id: "user-123",
      name: "Test User",
      email: "test@example.com",
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (getServerSession as any).mockResolvedValue(mockSession);
  });

  it("should return 401 if user is not authenticated", async () => {
    (getServerSession as any).mockResolvedValue(null);

    const req = new NextRequest(
      "http://localhost:3000/api/comments?problemId=problem-123"
    );

    const response = await GET(req);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.error).toBe("Unauthorized");
  });

  it("should return 400 if neither problemId nor nodeId is provided", async () => {
    const req = new NextRequest("http://localhost:3000/api/comments");

    const response = await GET(req);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("Either problemId or nodeId is required");
  });

  it("should return comments successfully", async () => {
    const mockProblem = { id: "problem-123", userId: "user-123" };
    const mockComments = [
      {
        id: "comment-1",
        content: "First comment",
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        user: {
          id: "user-123",
          name: "Test User",
          email: "test@example.com",
          image: null,
        },
        replies: [],
        mentions: [],
      },
    ];

    (prisma.problem.findFirst as any).mockResolvedValue(mockProblem);
    (prisma.comment.findMany as any).mockResolvedValue(mockComments);
    (prisma.comment.count as any).mockResolvedValue(1);

    const req = new NextRequest(
      "http://localhost:3000/api/comments?problemId=problem-123"
    );

    const response = await GET(req);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.comments).toHaveLength(1);
    expect(data.pagination.total).toBe(1);
  });
});
