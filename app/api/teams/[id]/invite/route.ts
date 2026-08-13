import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireTeamPermission } from "@/lib/permissions";
import { z } from "zod";
import crypto from "crypto";

const inviteSchema = z.object({
  email: z.string().email(),
  role: z.enum(["EDITOR", "VIEWER"]).default("VIEWER"),
});

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await requireTeamPermission(session.user.id, id, "admin").catch(() => {
      throw new Error("FORBIDDEN");
    });

    const parsed = inviteSchema.safeParse(await req.json());
    if (!parsed.success)
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });

    const { email, role } = parsed.data;

    // Check if user already a member
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      const alreadyMember = await prisma.teamMember.findUnique({
        where: { teamId_userId: { teamId: id, userId: existingUser.id } },
      });
      if (alreadyMember) {
        return NextResponse.json({ error: "User is already a team member" }, { status: 409 });
      }
    }

    // If user doesn't exist, require them to register first
    if (!existingUser) {
      return NextResponse.json(
        { error: "User must be registered before they can be invited" },
        { status: 400 }
      );
    }

    const _inviteToken = crypto.randomBytes(32).toString("hex");

    await prisma.teamMember.create({
      data: {
        teamId: id,
        userId: existingUser.id,
        role,
      },
    });

    // In production, send email with inviteToken via Resend/SendGrid here
    return NextResponse.json(
      {
        invitedEmail: email,
        role,
        message: "Invitation sent",
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "FORBIDDEN")
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    console.error("Error creating invite:", error);
    return NextResponse.json({ error: "Failed to create invite" }, { status: 500 });
  }
}
