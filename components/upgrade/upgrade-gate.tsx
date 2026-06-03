"use client";

import { useState } from "react";
import { UpgradeModal } from "./upgrade-modal";
import { getUpgradePrompt, type UpgradePromptId } from "@/lib/upgrade-prompts";

interface UpgradeGateProps {
  children: React.ReactNode;
  currentTier: string;
  /** Canonical feature id from lib/upgrade-prompts.ts (preferred). */
  featureId?: UpgradePromptId;
  /** Legacy: explicit required tier when not using featureId. */
  requiredTier?: "PRO" | "ENTERPRISE";
  /** Legacy: ad-hoc copy override. */
  reason?: string;
  /** If true, render children but show modal on interaction */
  soft?: boolean;
}

export function UpgradeGate({
  children,
  currentTier,
  featureId,
  requiredTier,
  reason,
  soft = false,
}: UpgradeGateProps) {
  const [showModal, setShowModal] = useState(false);

  const prompt = featureId ? getUpgradePrompt(featureId) : null;
  const tier = prompt?.requiredTier ?? requiredTier ?? "PRO";

  const tierRank: Record<string, number> = { FREE: 0, PRO: 1, ENTERPRISE: 2 };
  const hasAccess = (tierRank[currentTier] ?? 0) >= (tierRank[tier] ?? 1);

  if (hasAccess) return <>{children}</>;

  const modal = (
    <UpgradeModal
      open={showModal}
      onClose={() => setShowModal(false)}
      reason={reason}
      requiredTier={tier}
      featureId={featureId}
    />
  );

  if (soft) {
    return (
      <>
        <div onClick={() => setShowModal(true)} className="cursor-pointer">
          {children}
        </div>
        {modal}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowModal(true)}
        className="w-full opacity-60 cursor-pointer select-none"
        aria-label={`Upgrade to ${tier} to access this feature`}
      >
        {children}
      </button>
      {modal}
    </>
  );
}
