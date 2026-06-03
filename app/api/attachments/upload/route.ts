import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { put } from "@vercel/blob";
import { z } from "zod";

// Allowed file types
const ALLOWED_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/gif",
  "image/webp",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // docx
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // xlsx
  "text/plain",
  "text/markdown",
];

const ALLOWED_EXTENSIONS = [
  ".pdf",
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".docx",
  ".xlsx",
  ".txt",
  ".md",
];

// File size limits
const FREE_MAX_SIZE = 2 * 1024 * 1024; // 2 MB
const PRO_MAX_SIZE = 10 * 1024 * 1024; // 10 MB

// POST /api/attachments/upload - Upload file to Vercel Blob
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Parse form data
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const problemId = formData.get("problemId") as string | null;
    const nodeId = formData.get("nodeId") as string | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!problemId) {
      return NextResponse.json(
        { error: "problemId is required" },
        { status: 400 }
      );
    }

    // Verify user has access to the problem
    const problem = await prisma.problem.findFirst({
      where: {
        id: problemId,
        OR: [
          { userId: session.user.id },
          {
            team: {
              members: {
                some: {
                  userId: session.user.id,
                },
              },
            },
          },
        ],
      },
    });

    if (!problem) {
      return NextResponse.json(
        { error: "Problem not found or access denied" },
        { status: 404 }
      );
    }

    // Get user's subscription tier
    const subscription = await prisma.subscription.findFirst({
      where: { userId: session.user.id },
    });

    const tier = subscription?.tier || "FREE";
    const maxSize = tier === "FREE" ? FREE_MAX_SIZE : PRO_MAX_SIZE;

    // Validate file size
    if (file.size > maxSize) {
      const maxSizeMB = maxSize / (1024 * 1024);
      return NextResponse.json(
        {
          error: `File size exceeds ${maxSizeMB}MB limit for ${tier} tier`,
          limit: maxSize,
          tier,
        },
        { status: 413 }
      );
    }

    // Validate file type
    const fileExtension = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();

    if (!ALLOWED_TYPES.includes(file.type) && !ALLOWED_EXTENSIONS.includes(fileExtension)) {
      return NextResponse.json(
        {
          error: "File type not allowed",
          allowedTypes: ALLOWED_EXTENSIONS,
        },
        { status: 400 }
      );
    }

    // Check attachment count limit for FREE tier
    if (tier === "FREE" && nodeId) {
      const attachmentCount = await prisma.attachment.count({
        where: {
          problemId,
          nodeId,
        },
      });

      if (attachmentCount >= 2) {
        return NextResponse.json(
          {
            error: "FREE tier limit: 2 attachments per node. Upgrade to PRO for unlimited.",
            tier,
          },
          { status: 403 }
        );
      }
    }

    // Generate unique filename with UUID
    const uuid = crypto.randomUUID();
    const sanitizedOriginalName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const blobPath = `attachments/${uuid}/${sanitizedOriginalName}`;

    // Upload to Vercel Blob
    const blob = await put(blobPath, file, {
      access: "public",
      addRandomSuffix: false,
    });

    // Save metadata to database
    const attachment = await prisma.attachment.create({
      data: {
        problemId,
        nodeId,
        filename: sanitizedOriginalName,
        originalName: file.name,
        fileUrl: blob.url,
        blobUrl: blob.url,
        fileSize: file.size,
        mimeType: file.type,
        uploadedById: session.user.id,
      },
      include: {
        uploadedBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        id: attachment.id,
        url: attachment.fileUrl,
        filename: attachment.originalName,
        size: attachment.fileSize,
        mimeType: attachment.mimeType,
        uploadedBy: attachment.uploadedBy,
        createdAt: attachment.createdAt,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error uploading file:", error);
    return NextResponse.json(
      { error: "Failed to upload file" },
      { status: 500 }
    );
  }
}
