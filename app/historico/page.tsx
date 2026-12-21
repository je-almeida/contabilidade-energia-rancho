import { AppShell } from "@/components/AppShell";
import { HistoryScreen } from "@/components/screens/HistoryScreen";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function HistoryPage() {
  const user = await requireAuth();
  if (!user.isAdmin) redirect("/morador");
  return (
    <AppShell>
      <HistoryScreen />
    </AppShell>
  );
}
