import { AppShell } from "@/components/AppShell";
import { SettingsScreen } from "@/components/screens/SettingsScreen";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function SettingsPage() {
  const user = await requireAuth();
  if (!user.isAdmin) redirect("/morador");
  return (
    <AppShell>
      <SettingsScreen />
    </AppShell>
  );
}
