import { AppShell } from "@/components/AppShell";
import { LancamentoScreen } from "@/components/screens/LancamentoScreen";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function LancamentoPage() {
  const user = await requireAuth();
  if (!user.isAdmin) redirect("/morador");
  return (
    <AppShell>
      <LancamentoScreen />
    </AppShell>
  );
}
