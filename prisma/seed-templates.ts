import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const templates = [
  // Business Templates
  {
    title: "Business Strategy Analysis",
    description:
      "Comprehensive framework for analyzing business strategy, market position, and competitive advantages",
    category: "Business",
    structure: {
      id: "root",
      title: "Business Strategy Analysis",
      description: "Analyze and develop comprehensive business strategy",
      children: [
        {
          id: "market-analysis",
          title: "Market Analysis",
          description: "Evaluate market size, trends, and opportunities",
          children: [
            {
              id: "target-market",
              title: "Target Market Definition",
              description: "Define ideal customer segments and personas",
            },
            {
              id: "market-size",
              title: "Market Size & Growth",
              description: "Estimate TAM, SAM, and SOM",
            },
            {
              id: "trends",
              title: "Market Trends",
              description: "Identify key industry trends and drivers",
            },
          ],
        },
        {
          id: "competitive",
          title: "Competitive Analysis",
          description: "Assess competitive landscape and positioning",
          children: [
            {
              id: "competitors",
              title: "Key Competitors",
              description: "Identify and profile main competitors",
            },
            {
              id: "swot",
              title: "SWOT Analysis",
              description: "Analyze strengths, weaknesses, opportunities, threats",
            },
          ],
        },
        {
          id: "strategy",
          title: "Strategic Initiatives",
          description: "Define key strategic priorities and initiatives",
          children: [
            {
              id: "objectives",
              title: "Strategic Objectives",
              description: "Set clear, measurable objectives",
            },
            {
              id: "roadmap",
              title: "Implementation Roadmap",
              description: "Plan execution timeline and milestones",
            },
          ],
        },
      ],
    },
  },
  {
    title: "Product Launch Plan",
    description: "Step-by-step framework for planning and executing a successful product launch",
    category: "Business",
    structure: {
      id: "root",
      title: "Product Launch Plan",
      description: "Plan and execute a successful product launch",
      children: [
        {
          id: "pre-launch",
          title: "Pre-Launch Preparation",
          description: "Prepare all assets and materials before launch",
          children: [
            {
              id: "positioning",
              title: "Product Positioning",
              description: "Define value proposition and messaging",
            },
            {
              id: "materials",
              title: "Marketing Materials",
              description: "Create landing pages, demos, and collateral",
            },
          ],
        },
        {
          id: "launch",
          title: "Launch Execution",
          description: "Execute launch across all channels",
          children: [
            {
              id: "channels",
              title: "Launch Channels",
              description: "Identify and prepare launch channels",
            },
            {
              id: "timeline",
              title: "Launch Timeline",
              description: "Create detailed launch schedule",
            },
          ],
        },
        {
          id: "post-launch",
          title: "Post-Launch Activities",
          description: "Monitor and optimize after launch",
          children: [
            {
              id: "metrics",
              title: "Success Metrics",
              description: "Track KPIs and performance indicators",
            },
            {
              id: "feedback",
              title: "Customer Feedback",
              description: "Collect and analyze user feedback",
            },
          ],
        },
      ],
    },
  },
  {
    title: "Competitive Analysis",
    description: "Framework for analyzing competitors and identifying competitive advantages",
    category: "Business",
    structure: {
      id: "root",
      title: "Competitive Analysis",
      description: "Analyze competitive landscape and positioning",
      children: [
        {
          id: "identification",
          title: "Competitor Identification",
          description: "Identify direct and indirect competitors",
        },
        {
          id: "profiling",
          title: "Competitor Profiling",
          description: "Analyze competitor products, pricing, and positioning",
        },
        {
          id: "differentiation",
          title: "Differentiation Strategy",
          description: "Define unique value proposition and competitive advantages",
        },
      ],
    },
  },

  // Technical Templates
  {
    title: "System Architecture Design",
    description: "Framework for designing scalable and maintainable system architecture",
    category: "Technical",
    structure: {
      id: "root",
      title: "System Architecture Design",
      description: "Design scalable system architecture",
      children: [
        {
          id: "requirements",
          title: "Requirements Analysis",
          description: "Define functional and non-functional requirements",
          children: [
            {
              id: "functional",
              title: "Functional Requirements",
              description: "List core features and capabilities",
            },
            {
              id: "nonfunctional",
              title: "Non-Functional Requirements",
              description: "Define performance, security, scalability needs",
            },
          ],
        },
        {
          id: "design",
          title: "Architecture Design",
          description: "Design system components and interactions",
          children: [
            {
              id: "components",
              title: "System Components",
              description: "Define services, databases, and infrastructure",
            },
            {
              id: "data-flow",
              title: "Data Flow",
              description: "Map data flow between components",
            },
          ],
        },
        {
          id: "tech-stack",
          title: "Technology Stack",
          description: "Select technologies, frameworks, and tools",
        },
      ],
    },
  },
  {
    title: "Bug Root Cause Analysis",
    description: "Systematic approach to identifying and resolving software bugs",
    category: "Technical",
    structure: {
      id: "root",
      title: "Bug Root Cause Analysis",
      description: "Identify and resolve bug root causes",
      children: [
        {
          id: "reproduction",
          title: "Bug Reproduction",
          description: "Document steps to reproduce the bug",
        },
        {
          id: "investigation",
          title: "Investigation",
          description: "Analyze logs, stack traces, and system state",
        },
        {
          id: "root-cause",
          title: "Root Cause Identification",
          description: "Identify underlying cause of the bug",
        },
        {
          id: "solution",
          title: "Solution Design",
          description: "Design fix and prevention strategy",
        },
      ],
    },
  },
  {
    title: "API Design",
    description: "Framework for designing RESTful APIs with best practices",
    category: "Technical",
    structure: {
      id: "root",
      title: "API Design",
      description: "Design RESTful API with best practices",
      children: [
        {
          id: "resources",
          title: "Resource Modeling",
          description: "Define API resources and relationships",
        },
        {
          id: "endpoints",
          title: "Endpoint Design",
          description: "Design URL structure and HTTP methods",
        },
        { id: "data-models", title: "Data Models", description: "Define request/response schemas" },
        {
          id: "auth",
          title: "Authentication & Authorization",
          description: "Design security and access control",
        },
      ],
    },
  },

  // Project Templates
  {
    title: "Project Risk Assessment",
    description: "Framework for identifying and mitigating project risks",
    category: "Project",
    structure: {
      id: "root",
      title: "Project Risk Assessment",
      description: "Identify and mitigate project risks",
      children: [
        {
          id: "identification",
          title: "Risk Identification",
          description: "Identify potential risks across all areas",
        },
        {
          id: "analysis",
          title: "Risk Analysis",
          description: "Assess probability and impact of each risk",
        },
        {
          id: "mitigation",
          title: "Mitigation Strategies",
          description: "Develop plans to reduce or eliminate risks",
        },
        {
          id: "monitoring",
          title: "Risk Monitoring",
          description: "Track risks and trigger mitigation plans",
        },
      ],
    },
  },
  {
    title: "Sprint Planning",
    description: "Agile sprint planning framework for development teams",
    category: "Project",
    structure: {
      id: "root",
      title: "Sprint Planning",
      description: "Plan agile development sprint",
      children: [
        {
          id: "backlog",
          title: "Backlog Refinement",
          description: "Review and prioritize backlog items",
        },
        {
          id: "capacity",
          title: "Team Capacity",
          description: "Calculate available team capacity",
        },
        { id: "selection", title: "Story Selection", description: "Select stories for the sprint" },
        {
          id: "tasks",
          title: "Task Breakdown",
          description: "Break stories into actionable tasks",
        },
      ],
    },
  },
  {
    title: "OKR Setting",
    description: "Framework for setting Objectives and Key Results",
    category: "Project",
    structure: {
      id: "root",
      title: "OKR Setting",
      description: "Define Objectives and Key Results",
      children: [
        {
          id: "objectives",
          title: "Objectives",
          description: "Define ambitious, qualitative goals",
        },
        {
          id: "key-results",
          title: "Key Results",
          description: "Set measurable outcomes for each objective",
        },
        {
          id: "initiatives",
          title: "Initiatives",
          description: "Plan projects and activities to achieve KRs",
        },
        {
          id: "tracking",
          title: "Progress Tracking",
          description: "Monitor and report on OKR progress",
        },
      ],
    },
  },

  // Personal Template
  {
    title: "Decision Making Framework",
    description: "Structured approach to making important personal or professional decisions",
    category: "Personal",
    structure: {
      id: "root",
      title: "Decision Making Framework",
      description: "Make informed decisions systematically",
      children: [
        {
          id: "definition",
          title: "Define the Decision",
          description: "Clearly articulate the decision to be made",
        },
        { id: "options", title: "Identify Options", description: "List all possible alternatives" },
        {
          id: "criteria",
          title: "Evaluation Criteria",
          description: "Define criteria for evaluating options",
        },
        {
          id: "analysis",
          title: "Analyze Options",
          description: "Evaluate each option against criteria",
        },
        {
          id: "decision",
          title: "Make Decision",
          description: "Choose the best option and commit",
        },
      ],
    },
  },
];

async function main() {
  console.log("Seeding templates...");

  for (const template of templates) {
    await prisma.template.create({
      data: {
        ...template,
        isOfficial: true,
      },
    });
  }

  console.log(`Seeded ${templates.length} official templates`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
