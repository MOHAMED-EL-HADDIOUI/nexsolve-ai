import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  let dbStatus: "ok" | "error" = "error";

  try {
    await prisma.$queryRaw`SELECT 1`;
    dbStatus = "ok";
  } catch {
    // DB unreachable
  }

  const status = dbStatus === "ok" ? 200 : 503;

  return NextResponse.json(
    { status: dbStatus === "ok" ? "ok" : "degraded", db: dbStatus },
    { status }
  );
}
