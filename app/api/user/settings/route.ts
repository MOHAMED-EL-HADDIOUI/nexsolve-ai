import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { encrypt, maskApiKey } from "@/lib/encryption";

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      customAiProvider,
      customApiKey,
      customApiUrl,
      customApiModel,
      customInputCostPerM,
      customOutputCostPerM,
    } = await req.json();

    // Basic validation of provider if set
    const validProviders = ["anthropic", "openai", "google", "openai-compatible", null, ""];
    if (customAiProvider && !validProviders.includes(customAiProvider)) {
      return NextResponse.json({ error: "Invalid AI provider" }, { status: 400 });
    }

    // Validate custom cost overrides (must be non-negative numbers or null)
    if (customInputCostPerM !== undefined && customInputCostPerM !== null) {
      const val = Number(customInputCostPerM);
      if (isNaN(val) || val < 0) {
        return NextResponse.json({ error: "Invalid input cost value" }, { status: 400 });
      }
    }
    if (customOutputCostPerM !== undefined && customOutputCostPerM !== null) {
      const val = Number(customOutputCostPerM);
      if (isNaN(val) || val < 0) {
        return NextResponse.json({ error: "Invalid output cost value" }, { status: 400 });
      }
    }

    // Build update data - only update API key if explicitly provided
    const updateData: {
      customAiProvider: string | null;
      customApiUrl: string | null;
      customApiModel: string | null;
      customApiKey?: string | null;
      customInputCostPerM?: number | null;
      customOutputCostPerM?: number | null;
    } = {
      customAiProvider: customAiProvider || null,
      customApiUrl: customApiUrl || null,
      customApiModel: customApiModel || null,
    };

    // Only update API key if a new one is provided (not undefined)
    if (customApiKey !== undefined) {
      updateData.customApiKey = customApiKey ? encrypt(customApiKey) : null;
    }

    // Update custom cost overrides
    if (customInputCostPerM !== undefined) {
      updateData.customInputCostPerM =
        customInputCostPerM !== null ? Number(customInputCostPerM) : null;
    }
    if (customOutputCostPerM !== undefined) {
      updateData.customOutputCostPerM =
        customOutputCostPerM !== null ? Number(customOutputCostPerM) : null;
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: updateData,
    });

    // Return settings without the actual API key
    return NextResponse.json({
      customAiProvider: customAiProvider || null,
      customApiKeyMasked: customApiKey ? maskApiKey(customApiKey) : null,
      customApiUrl: customApiUrl || null,
      customApiModel: customApiModel || null,
      customInputCostPerM: customInputCostPerM ?? null,
      customOutputCostPerM: customOutputCostPerM ?? null,
    });
  } catch (error) {
    console.error("Error updating user settings:", error);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
