"use client";

import { useEffect, useState, type FormEvent } from "react";
import { hasSignedInHint } from "@/lib/auth-hint";
import { AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { PillButton } from "@/components/ui/Pill";

const ERRORS: Record<string, string> = {
  invalid_credentials: "Nesprávný e-mail nebo heslo.",
  locked: "Příliš mnoho neúspěšných pokusů. Zkuste to znovu za 15 minut.",
  rate_limited: "Příliš mnoho pokusů. Zkuste to prosím za chvíli.",
  network: "Nelze se spojit se serverem. Zkuste to prosím znovu.",
};

export function LoginForm() {
  const [mode, setMode] = useState<"login" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  // This page only renders when the server found no valid session. A leftover
  // "signed in" hint (e.g. the password was changed on another device) would
  // keep showing "Můj přehled" on the public pages: end that session for good.
  useEffect(() => {
    if (hasSignedInHint(document.cookie)) {
      fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    }
  }, []);

  async function login(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!email.trim() || !password) {
      setError("Vyplňte e-mail a heslo.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (res.ok) {
        window.location.assign("/app");
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { detail?: string };
      setError(ERRORS[data.detail ?? ""] ?? "Přihlášení se nezdařilo. Zkuste to prosím znovu.");
    } catch {
      setError(ERRORS.network);
    }
    setBusy(false);
  }

  async function sendReset(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!email.includes("@")) {
      setError("Zadejte e-mail, se kterým se přihlašujete.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (res.ok) setResetSent(true);
      else setError("E-mail se nepodařilo odeslat. Zkuste to prosím za chvíli.");
    } catch {
      setError(ERRORS.network);
    }
    setBusy(false);
  }

  const errorBox = error && (
    <p role="alert" className="flex items-start gap-2 rounded-[16px] bg-error/[0.07] px-4 py-3 text-[15px] text-[#b91c1c]">
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      {error}
    </p>
  );

  if (mode === "reset") {
    return (
      <form onSubmit={sendReset} className="mt-7 flex flex-col gap-5" noValidate>
        {resetSent ? (
          <p role="status" className="flex items-start gap-2 rounded-[16px] bg-primary/[0.08] px-4 py-3 text-[15px] text-primary-dark">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            Pokud k adrese existuje účet, poslali jsme na ni odkaz na nastavení nového hesla. Platí 60 minut.
          </p>
        ) : (
          <>
            <p className="text-[15px] leading-relaxed text-text-secondary">
              Pošleme vám e-mail s odkazem, přes který si nastavíte nové heslo.
            </p>
            <Input
              label="E-mail"
              aria-label="E-mail"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {errorBox}
            <PillButton type="submit" size="lg" loading={busy} className="w-full">
              Poslat odkaz
            </PillButton>
          </>
        )}
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setError(null);
            setResetSent(false);
          }}
          className="w-fit cursor-pointer text-[15px] font-semibold text-primary-dark hover:text-ink"
        >
          Zpět na přihlášení
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={login} className="mt-7 flex flex-col gap-5" noValidate>
      <Input
        label="E-mail"
        aria-label="E-mail"
        type="email"
        autoComplete="username"
        inputMode="email"
        autoCapitalize="none"
        spellCheck={false}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="login-password" className="text-[14px] font-semibold text-ink">
          Heslo
        </label>
        <div className="relative">
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full rounded-2xl border border-border bg-mist/60 py-3.5 pl-4 pr-12 text-base text-ink transition-[border-color,background-color,box-shadow] duration-300 hover:border-ink/20 focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/15"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Skrýt heslo" : "Zobrazit heslo"}
            aria-pressed={showPassword}
            className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-text-secondary hover:bg-ink/[0.05] hover:text-ink"
          >
            {showPassword ? <EyeOff className="size-[18px]" aria-hidden="true" /> : <Eye className="size-[18px]" aria-hidden="true" />}
          </button>
        </div>
      </div>
      {errorBox}
      <PillButton type="submit" size="lg" loading={busy} className="w-full">
        Přihlásit se
      </PillButton>
      <button
        type="button"
        onClick={() => {
          setMode("reset");
          setError(null);
        }}
        className="w-fit cursor-pointer text-[15px] font-semibold text-primary-dark hover:text-ink"
      >
        Zapomenuté heslo?
      </button>
    </form>
  );
}
