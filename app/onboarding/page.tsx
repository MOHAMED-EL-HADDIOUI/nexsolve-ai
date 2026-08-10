import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { getVariantAndTrack } from "@/lib/ab-test";

export const metadata = {
  title: "Welcome to NexSolve AI",
};

export default async function OnboardingPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/signin");

  const variant = await getVariantAndTrack("onboarding_first_step", session.user.id);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <OnboardingWizard firstStepVariant={variant} />
    </div>
  );
}
