import { redirect } from "next/navigation";
import { AppShell } from "@/components/app/AppShell";
import { getSessionUser } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export default async function SignedInLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/app/prihlaseni");
  return (
    <AppShell user={{ email: user.email, displayName: user.displayName }}>
      {children}
    </AppShell>
  );
}
