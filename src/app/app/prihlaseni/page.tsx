import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/app/LoginForm";
import { Logo } from "@/components/ui/Logo";
import { getSessionUser } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Přihlášení" };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getSessionUser()) redirect("/app");

  return (
    <main className="relative isolate flex min-h-full flex-1 flex-col items-center overflow-hidden px-4 pb-16 pt-8 sm:pt-12">
      <div className="aurora" aria-hidden="true" />
      <div className="aurora-center" aria-hidden="true" />

      <Link href="/" aria-label="ANOTE – úvodní stránka" className="rounded-full">
        <Logo />
      </Link>

      <div className="mt-10 w-full max-w-[28rem] rounded-[32px] border border-[#e8eeee] bg-white p-6 shadow-[var(--shadow-chip)] sm:mt-16 sm:p-10">
        <h1 className="display-tight text-[clamp(2rem,7vw,2.6rem)] text-ink">Přihlášení</h1>
        <p className="mt-2 text-[16px] leading-relaxed text-text-secondary">
          Stejný účet jako v mobilní aplikaci ANOTE.
        </p>
        <LoginForm />
      </div>

      <p className="mt-8 max-w-[28rem] text-center text-[14px] leading-relaxed text-text-secondary">
        Účty zakládáme ordinacím, které ANOTE používají.{" "}
        <Link href="/kontakt" className="font-semibold text-primary-dark underline">
          Napište nám
        </Link>
        , pokud ho chcete také.
      </p>
    </main>
  );
}
