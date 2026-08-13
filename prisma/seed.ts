import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Demo users
  const password = await bcrypt.hash("Password123!", 10);

  const alice = await prisma.user.upsert({
    where: { email: "alice@example.com" },
    update: {},
    create: {
      email: "alice@example.com",
      name: "Alice Demo",
      password,
      onboarded: true,
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: "bob@example.com" },
    update: {},
    create: {
      email: "bob@example.com",
      name: "Bob Demo",
      password,
      onboarded: true,
    },
  });

  const testUserPassword = await bcrypt.hash("TestPassword123!", 10);
  const testUser = await prisma.user.upsert({
    where: { email: "test@nexsolve.dev" },
    update: {},
    create: {
      email: "test@nexsolve.dev",
      name: "Test User",
      password: testUserPassword,
      onboarded: true,
    },
  });

  // Subscriptions
  await prisma.subscription.upsert({
    where: { stripeCustomerId: "cus_demo_alice" },
    update: {},
    create: {
      userId: alice.id,
      tier: "PRO",
      status: "ACTIVE",
      stripeCustomerId: "cus_demo_alice",
    },
  });

  await prisma.subscription.upsert({
    where: { stripeCustomerId: "cus_demo_bob" },
    update: {},
    create: {
      userId: bob.id,
      tier: "FREE",
      status: "ACTIVE",
      stripeCustomerId: "cus_demo_bob",
    },
  });

  await prisma.subscription.upsert({
    where: { stripeCustomerId: "cus_demo_test" },
    update: {},
    create: {
      userId: testUser.id,
      tier: "PRO",
      status: "ACTIVE",
      stripeCustomerId: "cus_demo_test",
    },
  });

  // Sample problem with tree
  const problem = await prisma.problem.upsert({
    where: { shareToken: "demo-seed-token" },
    update: {},
    create: {
      userId: alice.id,
      title: "Scale backend to 10x traffic",
      description:
        "Our API is currently handling 1k req/s but we expect to need 10k req/s in Q3. We need a plan to scale horizontally and reduce DB bottlenecks.",
      status: "IN_PROGRESS",
      shareToken: "demo-seed-token",
      isPublic: false,
      treeData: {
        id: "root",
        title: "Scale backend to 10x traffic",
        description: "Top-level goal",
        status: "IN_PROGRESS",
        children: [
          {
            id: "node-1",
            title: "Database optimization",
            description: "Reduce query times and add read replicas",
            status: "COMPLETED",
            completedAt: new Date().toISOString(),
            children: [
              {
                id: "node-1-1",
                title: "Add read replicas",
                description: "PostgreSQL streaming replication",
                status: "COMPLETED",
                completedAt: new Date().toISOString(),
              },
              {
                id: "node-1-2",
                title: "Query optimization",
                description: "Analyze slow query log and add missing indexes",
                status: "COMPLETED",
                completedAt: new Date().toISOString(),
              },
            ],
          },
          {
            id: "node-2",
            title: "Horizontal scaling",
            description: "Deploy multiple app instances behind a load balancer",
            status: "IN_PROGRESS",
            children: [
              {
                id: "node-2-1",
                title: "Containerize with Docker",
                description: "Create production Dockerfile and compose setup",
                status: "COMPLETED",
                completedAt: new Date().toISOString(),
              },
              {
                id: "node-2-2",
                title: "Kubernetes deployment",
                description: "Write Helm charts and HPA config",
                status: "IN_PROGRESS",
              },
            ],
          },
          {
            id: "node-3",
            title: "Caching layer",
            description: "Add Redis for session and query caching",
            status: "TODO",
          },
        ],
      },
    },
  });

  // Tags
  const tags = await Promise.all([
    prisma.tag.upsert({
      where: { name: "backend" },
      update: {},
      create: { name: "backend", color: "#6366f1" },
    }),
    prisma.tag.upsert({
      where: { name: "database" },
      update: {},
      create: { name: "database", color: "#8b5cf6" },
    }),
    prisma.tag.upsert({
      where: { name: "performance" },
      update: {},
      create: { name: "performance", color: "#f59e0b" },
    }),
    prisma.tag.upsert({
      where: { name: "devops" },
      update: {},
      create: { name: "devops", color: "#10b981" },
    }),
  ]);

  // Problem tags
  for (const tag of tags.slice(0, 3)) {
    await prisma.problemTag.upsert({
      where: { problemId_tagId: { problemId: problem.id, tagId: tag.id } },
      update: {},
      create: { problemId: problem.id, tagId: tag.id },
    });
  }

  // Official templates
  const templates = [
    {
      title: "Product Launch Checklist",
      description: "Systematic breakdown for launching a new product",
      category: "Business",
      isOfficial: true,
      structure: {
        id: "root",
        title: "Product Launch",
        description: "Root node",
        children: [
          { id: "t1", title: "Market Research", description: "Validate demand and competition" },
          {
            id: "t2",
            title: "MVP Development",
            description: "Build and test the core feature set",
          },
          { id: "t3", title: "Marketing Strategy", description: "Define channels and messaging" },
          { id: "t4", title: "Launch & Measure", description: "Go live and track KPIs" },
        ],
      },
    },
    {
      title: "Technical Debt Reduction",
      description: "Prioritize and systematically eliminate tech debt",
      category: "Technical",
      isOfficial: true,
      structure: {
        id: "root",
        title: "Tech Debt Reduction",
        description: "Root node",
        children: [
          {
            id: "t1",
            title: "Audit & Prioritize",
            description: "Catalog all debt items by severity",
          },
          {
            id: "t2",
            title: "Architecture Improvements",
            description: "Address structural issues",
          },
          { id: "t3", title: "Test Coverage", description: "Increase automated test coverage" },
          { id: "t4", title: "Documentation", description: "Document systems and APIs" },
        ],
      },
    },
    {
      title: "Hiring Process",
      description: "End-to-end hiring workflow for a new role",
      category: "Business",
      isOfficial: true,
      structure: {
        id: "root",
        title: "Hiring Process",
        description: "Root node",
        children: [
          { id: "t1", title: "Define Role", description: "Write JD and compensation range" },
          { id: "t2", title: "Sourcing", description: "Job boards, referrals, outreach" },
          { id: "t3", title: "Interviews", description: "Screen, technical, culture rounds" },
          { id: "t4", title: "Offer & Onboarding", description: "Extend offer and 30/60/90 plan" },
        ],
      },
    },
  ];

  for (const t of templates) {
    await prisma.template.upsert({
      where: { id: `template-${t.title.toLowerCase().replace(/\s+/g, "-")}` },
      update: {},
      create: { ...t, id: `template-${t.title.toLowerCase().replace(/\s+/g, "-")}` } as Parameters<
        typeof prisma.template.create
      >[0]["data"],
    });
  }

  // Activity log entries
  await prisma.activityLog.create({
    data: {
      problemId: problem.id,
      nodeId: "node-1",
      userId: alice.id,
      type: "status_changed",
      metadata: {
        previousStatus: "TODO",
        newStatus: "COMPLETED",
        nodeTitle: "Database optimization",
      },
    },
  });

  // Credits (Phase 4-C)
  await prisma.creditBalance.upsert({
    where: { userId: bob.id },
    update: { credits: 10 },
    create: { userId: bob.id, credits: 10 },
  });
  await prisma.creditTransaction.upsert({
    where: { externalId: `seed:bob:initial` },
    update: {},
    create: {
      userId: bob.id,
      amount: 10,
      type: "BONUS",
      description: "Welcome to NexSolve AI",
      externalId: `seed:bob:initial`,
    },
  });

  // Mark alice as a site admin so she can use /api/admin/*.
  await prisma.user.update({
    where: { id: alice.id },
    data: { isAdmin: true },
  });

  console.log("Seed complete.");
  console.log("  alice@example.com / Password123! (Pro, admin)");
  console.log("  bob@example.com   / Password123! (Free, 10 credits)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
