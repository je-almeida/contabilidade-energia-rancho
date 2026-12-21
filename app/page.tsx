import { AppShell } from "@/components/AppShell";
import { DashboardScreen } from "@/components/screens/DashboardScreen";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Home() {
  const user = await requireAuth();
  if (!user.isAdmin) redirect("/morador");
  return (
    <AppShell>
      <DashboardScreen />
    </AppShell>
  );
}
