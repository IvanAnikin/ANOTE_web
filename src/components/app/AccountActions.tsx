"use client";

import { useState } from "react";
import { CheckCircle2, KeyRound, LogOut } from "lucide-react";
import { PillButton } from "@/components/ui/Pill";

/** Password change (via the e-mailed reset link) and sign-out. */
export function AccountActions({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [leaving, setLeaving] = useState(false);

  async function sendReset() {
    setState("sending");
    try {
      const res = await fetch("/api/auth/password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setState(res.ok ? "sent" : "error");
    } catch {
      setState("error");
    }
  }

  async function logout() {
    setLeaving(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    window.location.assign("/app/prihlaseni");
  }

  return (
    <section className="flex flex-col rounded-[28px] border border-border bg-white p-6 shadow-[var(--shadow-sm)] sm:p-8">
      <h2 className="display-tight text-[24px] text-ink">Heslo a přihlášení</h2>
      <p className="mt-3 text-[16px] leading-relaxed text-text-secondary">
        Heslo je stejné pro web i mobilní aplikaci. Pošleme vám e-mail s odkazem, přes který si nastavíte nové. Po změně
        hesla se odhlásíte na všech zařízeních.
      </p>

      <div className="mt-6">
        {state === "sent" ? (
          <p role="status" className="flex items-start gap-2 rounded-[20px] bg-primary/[0.08] px-4 py-3 text-[15px] text-primary-dark">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            Odkaz na změnu hesla jsme poslali na {email}. Platí 60 minut.
          </p>
        ) : (
          <PillButton
            tone="light"
            knob={false}
            loading={state === "sending"}
            icon={<KeyRound className="size-4" aria-hidden="true" />}
            onClick={sendReset}
          >
            Poslat odkaz na změnu hesla
          </PillButton>
        )}
        {state === "error" && (
          <p role="alert" className="mt-3 text-[15px] text-[#b91c1c]">
            E-mail se nepodařilo odeslat. Zkuste to prosím za chvíli.
          </p>
        )}
      </div>

      <div className="min-h-8 flex-1" aria-hidden="true" />
      <div className="border-t border-border pt-6">
        <PillButton
          tone="light"
          knob={false}
          loading={leaving}
          icon={<LogOut className="size-4" aria-hidden="true" />}
          onClick={logout}
        >
          Odhlásit se
        </PillButton>
      </div>
    </section>
  );
}
