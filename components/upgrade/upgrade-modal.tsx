"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { getUpgradePrompt, type UpgradePromptId } from "@/lib/upgrade-prompts";

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
  reason?: string;
  requiredTier?: "PRO" | "ENTERPRISE";
  featureId?: UpgradePromptId;
}

const PRO_FEATURES = [
  "Unlimited problems per month",
  "File attachments",
  "AI solution comparison (up to 5 approaches)",
  "Iterative AI chat",
  "Priority support",
];

const ENTERPRISE_FEATURES = [
  "Everything in Pro",
  "Team workspaces",
  "Real-time collaboration",
  "Custom AI prompts",
  "REST API access",
  "SSO & advanced security",
];

export function UpgradeModal({
  open,
  onClose,
  reason,
  requiredTier,
  featureId,
}: UpgradeModalProps) {
  const router = useRouter();
  const prompt = featureId ? getUpgradePrompt(featureId) : null;
  const tier = prompt?.requiredTier ?? requiredTier ?? "PRO";
  const features = tier === "ENTERPRISE" ? ENTERPRISE_FEATURES : PRO_FEATURES;
  const price = tier === "ENTERPRISE" ? "$99/month" : "$19/month";
  const titleText = prompt?.title ?? `Upgrade to ${tier}`;
  const bodyText = reason ?? prompt?.body ?? `This feature requires a ${tier} subscription.`;

  const handleUpgrade = () => {
    onClose();
    router.push("/pricing");
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <Zap className="h-5 w-5 text-yellow-500" />
            <Badge variant="default" className="text-xs">
              {tier}
            </Badge>
          </div>
          <DialogTitle>{titleText}</DialogTitle>
          <DialogDescription>{bodyText}</DialogDescription>
        </DialogHeader>

        <div className="space-y-2 py-2">
          {features.map((f) => (
            <div key={f} className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
              <span>{f}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2 pt-2">
          <Button onClick={handleUpgrade} className="w-full">
            Upgrade for {price}
          </Button>
          <Button variant="ghost" size="sm" onClick={onClose} className="w-full">
            Maybe later
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
