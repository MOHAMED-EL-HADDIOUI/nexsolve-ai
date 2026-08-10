import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { z } from "zod";

const listTemplatesSchema = z.object({
  category: z.string().optional(),
  search: z.string().optional(),
});

const createTemplateSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(2000),
  category: z.enum(["Business", "Technical", "Project", "Personal"]),
  structure: z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    children: z.array(z.any()).optional(),
  }),
});

// GET /api/templates - List all templates
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const validation = listTemplatesSchema.safeParse({
      category: searchParams.get("category") || undefined,
      search: searchParams.get("search") || undefined,
    });

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid parameters", details: validation.error.errors },
        { status: 400 }
      );
    }

    const { category, search } = validation.data;

    // Build where clause
    const where: Prisma.TemplateWhereInput = {};

    if (category) {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    // Fetch templates
    const templates = await prisma.template.findMany({
      where,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
      orderBy: [
        { isOfficial: "desc" }, // Official templates first
        { usageCount: "desc" }, // Then by popularity
        { createdAt: "desc" },
      ],
    });

    return NextResponse.json({
      templates: templates.map((t) => ({
        id: t.id,
        title: t.title,
        description: t.description,
        category: t.category,
        isOfficial: t.isOfficial,
        usageCount: t.usageCount,
        author: t.author,
        createdAt: t.createdAt,
      })),
    });
  } catch (error) {
    console.error("Error fetching templates:", error);
    return NextResponse.json(
      { error: "Failed to fetch templates" },
      { status: 500 }
    );
  }
}

// POST /api/templates - Create community template (PRO users only)
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user has PRO tier
    const subscription = await prisma.subscription.findFirst({
      where: { userId: session.user.id },
    });

    const tier = subscription?.tier || "FREE";

    if (tier === "FREE") {
      return NextResponse.json(
        { error: "PRO tier required to create templates" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const validation = createTemplateSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid input", details: validation.error.errors },
        { status: 400 }
      );
    }

    const { title, description, category, structure } = validation.data;

    // Create template
    const template = await prisma.template.create({
      data: {
        title,
        description,
        category,
        structure,
        isOfficial: false,
        authorId: session.user.id,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
    });

    return NextResponse.json(template, { status: 201 });
  } catch (error) {
    console.error("Error creating template:", error);
    return NextResponse.json(
      { error: "Failed to create template" },
      { status: 500 }
    );
  }
}
