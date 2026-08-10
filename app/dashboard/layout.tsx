import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { MobileDashboardShell } from "@/components/layout/mobile-dashboard-shell";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/signin");
  }

  // Redirect new users to onboarding
  const onboarded = (session.user as { onboarded?: boolean }).onboarded;
  if (onboarded === false) {
    redirect("/onboarding");
  }

  return <MobileDashboardShell>{children}</MobileDashboardShell>;
}
