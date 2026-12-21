import { AppShell } from "@/components/AppShell";
import { ResidentsScreen } from "@/components/screens/ResidentsScreen";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function ResidentsPage() {
  const user = await requireAuth();
  if (!user.isAdmin) redirect("/morador");
  return (
    <AppShell>
      <ResidentsScreen />
    </AppShell>
  );
}
