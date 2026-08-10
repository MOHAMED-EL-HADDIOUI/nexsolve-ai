import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { checkRateLimit } from "@/lib/rate-limit";
import { validatePassword } from "@/lib/permissions";

const registerSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  email: z.string().email().max(254),
  // Block obviously weak passwords; NextAuth handles the rest of authn.
  password: z.string().min(8).max(200),
});

export async function POST(req: NextRequest) {
  try {
    // IP-based rate limit to slow signup bots.
    // x-forwarded-for is set by Vercel; fall back to a constant in dev.
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";
    const rl = await checkRateLimit(`register:${ip}`, "FREE");
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many signup attempts. Try again later.", resetAt: rl.resetAt },
        { status: 429 }
      );
    }

    const parsed = registerSchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }
    const { name, email, password } = parsed.data;

    // Enforce password complexity check
    const pwCheck = validatePassword(password);
    if (!pwCheck.valid) {
      return NextResponse.json({ error: pwCheck.errors[0] }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      // Return generic success to prevent user enumeration — do NOT leak user data
      return NextResponse.json(
        { message: "If this email is not already registered, an account has been created." },
        { status: 201 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
    });

    // Create free subscription and initial credit balance in a transaction
    await prisma.$transaction([
      prisma.subscription.create({
        data: {
          userId: user.id,
          tier: "FREE",
          status: "ACTIVE",
        },
      }),
      prisma.creditBalance.create({
        data: {
          userId: user.id,
          credits: 1000, // Initial free credits for new users
        },
      }),
      prisma.creditTransaction.create({
        data: {
          userId: user.id,
          amount: 1000,
          type: "BONUS",
          description: "Welcome bonus - 1000 free credits",
        },
      }),
    ]);

    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating user:", error);
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
  }
}
