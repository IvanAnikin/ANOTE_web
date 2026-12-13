"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, MailCheck } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { PillButton } from "@/components/ui/Pill";
import { anoteApiBase } from "@/lib/constants";
import type { Dictionary } from "@/lib/dictionary-types";
import {
  MIN_PASSWORD_LENGTH,
  isPlausibleEmail,
  readResetToken,
  requestOutcome,
  resetOutcome,
  searchWithoutToken,
  validateNewPassword,
  type PasswordInputError,
  type RequestOutcome,
  type ResetOutcome,
} from "@/lib/password-reset";

type Texts = Dictionary["passwordReset"];

// "loading" until the token has been read from the URL on the client.
// Without a valid token (page opened directly, or the link expired) the page
// offers to e-mail a new link, so nobody has to go back to the app for it.
type Phase = "loading" | "missing_token" | "form" | "submitting" | "success" | "expired_token";
type RequestPhase = "idle" | "sending" | "sent";

export function PasswordResetForm({ t }: { t: Texts }) {
  const [phase, setPhase] = useState<Phase>("loading");
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [inputError, setInputError] = useState<PasswordInputError | null>(null);
  const [apiError, setApiError] = useState<Exclude<ResetOutcome, "success" | "expired_token"> | null>(null);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState(false);
  const [requestPhase, setRequestPhase] = useState<RequestPhase>("idle");
  const [requestError, setRequestError] = useState<Exclude<RequestOutcome, "sent"> | null>(null);

  useEffect(() => {
    const found = readResetToken(window.location.search);
    // Keep the token out of the address bar, history and any later Referer.
    if (window.location.search.includes("token")) {
      const clean =
        window.location.pathname + searchWithoutToken(window.location.search) + window.location.hash;
      window.history.replaceState(null, "", clean);
    }
    setToken(found);
    setPhase(found ? "form" : "missing_token");
  }, []);

  async function submit(e?: FormEvent) {
    e?.preventDefault();
    if (!token || phase === "submitting") return;

    const invalid = validateNewPassword(password, confirmation);
    setInputError(invalid);
    if (invalid) return;

    setApiError(null);
    setPhase("submitting");
    let outcome: ResetOutcome = "error";
    try {
      const res = await fetch(`${anoteApiBase}/auth/password-reset/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, new_password: password }),
        credentials: "omit",
        referrerPolicy: "no-referrer",
        cache: "no-store",
      });
      const body: unknown = await res.json().catch(() => null);
      outcome = resetOutcome(res.status, body);
    } catch {
      outcome = "error";
    }

    if (outcome === "success" || outcome === "expired_token") {
      setPassword("");
      setConfirmation("");
      setToken(null);
      setPhase(outcome);
      return;
    }
    setApiError(outcome);
    setPhase("form");
  }

  async function requestLink(e?: FormEvent) {
    e?.preventDefault();
    if (requestPhase === "sending") return;
    const value = email.trim();
    const invalid = !isPlausibleEmail(value);
    setEmailError(invalid);
    if (invalid) return;

    setRequestError(null);
    setRequestPhase("sending");
    let outcome: RequestOutcome = "error";
    try {
      const res = await fetch(`${anoteApiBase}/auth/password-reset/request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value }),
        credentials: "omit",
        referrerPolicy: "no-referrer",
        cache: "no-store",
      });
      outcome = requestOutcome(res.status);
    } catch {
      outcome = "error";
    }
    if (outcome === "sent") {
      setRequestPhase("sent");
      return;
    }
    setRequestError(outcome);
    setRequestPhase("idle");
  }

  if (phase === "success") {
    return (
      <div role="status" className="mt-6 rounded-[24px] bg-success/[0.07] p-5 sm:p-6">
        <CheckCircle2 className="mb-3 size-8 text-success" aria-hidden />
        <p className="mb-1 text-[17px] font-semibold text-ink">{t.successHeading}</p>
        <p className="leading-relaxed text-text-secondary">{t.success}</p>
      </div>
    );
  }

  if (phase === "missing_token" || phase === "expired_token") {
    if (requestPhase === "sent") {
      return (
        <div role="status" className="mt-6 rounded-[24px] bg-success/[0.07] p-5 sm:p-6">
          <MailCheck className="mb-3 size-8 text-success" aria-hidden />
          <p className="mb-1 text-[17px] font-semibold text-ink">{t.requestSentHeading}</p>
          <p className="leading-relaxed text-text-secondary">{t.requestSent}</p>
        </div>
      );
    }
    const sending = requestPhase === "sending";
    const requestMessage =
      requestError === "rate_limited"
        ? t.errors.rateLimited
        : requestError === "error"
          ? t.errors.requestGeneric
          : null;
    return (
      <>
        {phase === "expired_token" && (
          <div
            role="alert"
            className="mb-6 flex gap-3 rounded-[24px] border border-error/25 bg-error/[0.05] p-5 leading-relaxed text-ink sm:p-6"
          >
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-error" aria-hidden />
            <p>{t.errors.expiredToken}</p>
          </div>
        )}
        <p className="mb-8 leading-relaxed text-text-secondary">{t.requestIntro}</p>
        <form onSubmit={requestLink} noValidate className="flex flex-col gap-5">
          <Input
            id="reset-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            label={t.email}
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={emailError ? t.errors.invalidEmail : undefined}
            disabled={sending}
          />
          {requestMessage && (
            <div
              role="alert"
              className="rounded-[20px] border border-error/25 bg-error/[0.05] px-4 py-3.5 text-sm leading-relaxed text-ink"
            >
              <p>{requestMessage}</p>
            </div>
          )}
          <PillButton
            type="submit"
            size="lg"
            knob={false}
            loading={sending}
            disabled={sending}
            className="mt-1 w-full"
          >
            {sending ? t.requestSubmitting : t.requestSubmit}
          </PillButton>
        </form>
      </>
    );
  }

  const submitting = phase === "submitting";
  const fieldError = inputError === "too_short" ? t.errors.tooShort : undefined;
  const confirmError = inputError === "mismatch" ? t.errors.mismatch : undefined;
  const apiMessage =
    apiError === "weak_password"
      ? t.errors.weakPassword
      : apiError === "rate_limited"
        ? t.errors.rateLimited
        : apiError === "error"
          ? t.errors.generic
          : null;

  return (
    <>
      <p className="mb-8 leading-relaxed text-text-secondary">{t.intro}</p>
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <div>
          <Input
            id="new-password"
            name="new-password"
            type="password"
            autoComplete="new-password"
            label={t.newPassword}
            minLength={MIN_PASSWORD_LENGTH}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldError}
            aria-describedby="password-rule"
            disabled={submitting}
          />
          <p id="password-rule" className="mt-1.5 text-sm text-text-secondary">
            {t.rule}
          </p>
        </div>
        <Input
          id="confirm-password"
          name="confirm-password"
          type="password"
          autoComplete="new-password"
          label={t.confirmPassword}
          required
          value={confirmation}
          onChange={(e) => setConfirmation(e.target.value)}
          error={confirmError}
          disabled={submitting}
        />

        {apiMessage && (
          <div
            role="alert"
            className="rounded-[20px] border border-error/25 bg-error/[0.05] px-4 py-3.5 text-sm leading-relaxed text-ink"
          >
            <p>{apiMessage}</p>
            {apiError === "error" && (
              <button
                type="button"
                onClick={() => submit()}
                className="mt-2 cursor-pointer font-semibold text-primary-dark underline decoration-primary-dark/30 underline-offset-4 hover:decoration-primary-dark"
              >
                {t.retry}
              </button>
            )}
          </div>
        )}

        <PillButton
          type="submit"
          size="lg"
          knob={false}
          loading={submitting}
          disabled={phase !== "form"}
          className="mt-1 w-full"
        >
          {submitting ? t.submitting : t.submit}
        </PillButton>
      </form>
    </>
  );
}
