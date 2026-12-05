"use client";

import { Input, Textarea, Checkbox } from "@/components/ui/Input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { Check, Mail, Phone } from "lucide-react";
import { PillButton, PillLink } from "@/components/ui/Pill";
import { OverviewPill } from "@/components/ui/OverviewPill";
import { TypeIn } from "@/components/animations/TypeIn";
import { trackEvent } from "@/lib/analytics";
import type { Dictionary } from "@/lib/dictionary-types";
import type { Locale } from "@/lib/i18n";

export function BottomCTA({
  dict,
  compact,
  lang,
}: {
  dict: Dictionary;
  compact?: boolean;
  lang?: Locale;
}) {
  if (compact) {
    return <CompactCTA dict={dict} lang={lang} />;
  }
  return <FullCTA dict={dict} />;
}

function CompactCTA({ dict, lang }: { dict: Dictionary; lang?: Locale }) {
  const t = dict.bottomCta;
  const prefix = lang === "cs" ? "" : "/en";
  const kontaktSlug = lang === "cs" ? "kontakt" : "contact";

  return (
    <section className="relative isolate overflow-hidden pb-32 pt-10 sm:pb-40">
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 -z-10 h-[620px] w-[min(1300px,120vw)] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgba(104,226,200,0.34),rgba(170,160,255,0.2)_45%,transparent_72%)] blur-3xl"
      />
      <div className="mx-auto max-w-5xl px-5 text-center sm:px-6">
        <TypeIn as="h2" lines={[t.ctaOnlyHeading]} className="display text-[clamp(2.6rem,6vw,4.8rem)] text-ink" />
        <p className="mx-auto mt-6 max-w-xl text-lg text-text-secondary sm:text-xl">{t.ctaOnlySubheading}</p>
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <PillLink
            href={`${prefix}/${kontaktSlug}`}
            size="lg"
            className="w-full max-w-[320px] sm:w-auto"
            onClick={() => trackEvent("cta_click", { location: "compact_cta" })}
          >
            {t.ctaOnlyButton}
          </PillLink>
          <PillLink
            href={`${prefix}/demo`}
            tone="light"
            size="lg"
            className="signed-out-only w-full max-w-[320px] sm:w-auto"
          >
            {dict.nav.tryDemo}
          </PillLink>
          <OverviewPill
            label={dict.nav.myOverview}
            location="compact_cta"
            tone="light"
            size="lg"
            className="w-full max-w-[320px] sm:w-auto"
          />
        </div>
      </div>
    </section>
  );
}

function FullCTA({ dict }: { dict: Dictionary }) {
  const t = dict.bottomCta;

  const contactSchema = z.object({
    name: z.string().min(1, t.errors.nameRequired),
    email: z.string().email(t.errors.emailInvalid),
    phone: z.string().optional(),
    message: z.string().optional(),
    gdpr: z.literal(true, {
      error: t.errors.gdprRequired,
    }),
  });

  type ContactFormValues = z.infer<typeof contactSchema>;

  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      message: "",
    },
  });

  const onSubmit = async (data: ContactFormValues) => {
    setServerError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? t.serverError);
      }
      setSubmitted(true);
      trackEvent("contact_form_submit");
    } catch (err) {
      setServerError(err instanceof Error ? err.message : t.serverError);
    }
  };

  return (
    <section id="cta-bottom" className="px-3 pb-24 sm:px-5 sm:pb-32">
      <div className="relative isolate mx-auto grid max-w-[1400px] gap-12 overflow-hidden rounded-[36px] bg-ink px-5 py-16 text-white sm:rounded-[48px] sm:px-10 sm:py-24 lg:grid-cols-[1fr_1.05fr] lg:gap-20 lg:px-20">
        <div
          aria-hidden="true"
          className="absolute -left-40 -top-40 -z-10 size-[620px] rounded-full bg-[radial-gradient(closest-side,rgba(53,194,212,0.25),transparent)]"
        />
        <div>
          <h2 className="display text-[clamp(2.6rem,5.4vw,4.4rem)] text-white">{t.heading}</h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-white/70">{t.subheading}</p>
          <div className="mt-10 flex flex-col gap-3 text-[16px]">
            <a
              href="mailto:anote-appka@outlook.com"
              onClick={() => trackEvent("email_click", { location: "bottom_cta" })}
              className="inline-flex w-fit items-center gap-3 rounded-full border border-white/15 py-2 pl-2 pr-5 text-white/85 transition-colors hover:border-white/35 hover:text-white"
            >
              <span className="grid size-9 place-items-center rounded-full bg-white/10">
                <Mail className="size-4" aria-hidden="true" />
              </span>
              anote-appka@outlook.com
            </a>
            <a
              href="tel:+420735852353"
              onClick={() => trackEvent("phone_click", { location: "bottom_cta" })}
              className="tabular inline-flex w-fit items-center gap-3 rounded-full border border-white/15 py-2 pl-2 pr-5 text-white/85 transition-colors hover:border-white/35 hover:text-white"
            >
              <span className="grid size-9 place-items-center rounded-full bg-white/10">
                <Phone className="size-4" aria-hidden="true" />
              </span>
              {t.phone}
            </a>
          </div>
        </div>

        <div>
          {submitted ? (
            <div className="flex h-full min-h-[420px] flex-col items-center justify-center rounded-[28px] bg-white p-10 text-center text-ink" role="status">
              <div className="mb-5 grid size-16 place-items-center rounded-full bg-spectrum">
                <Check className="size-7 text-ink" aria-hidden="true" />
              </div>
              <h3 className="display-tight text-3xl">{t.successTitle}</h3>
              <p className="mt-3 text-text-secondary">{t.successMessage}</p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-5 rounded-[28px] bg-white p-6 text-ink sm:p-9"
              noValidate
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  label={t.labels.name}
                  placeholder={t.placeholders.name}
                  autoComplete="name"
                  error={errors.name?.message}
                  {...register("name")}
                />
                <Input
                  label={t.labels.email}
                  type="email"
                  autoComplete="email"
                  placeholder={t.placeholders.email}
                  error={errors.email?.message}
                  {...register("email")}
                />
              </div>
              <Input
                label={t.labels.phone}
                type="tel"
                autoComplete="tel"
                placeholder={t.placeholders.phone}
                error={errors.phone?.message}
                {...register("phone")}
              />
              <Textarea
                label={t.labels.message}
                placeholder={t.placeholders.message}
                error={errors.message?.message}
                {...register("message")}
              />
              <Checkbox label={t.labels.gdpr} error={errors.gdpr?.message} {...register("gdpr")} />
              {serverError && (
                <p className="text-center text-sm text-error" role="alert">
                  {serverError}
                </p>
              )}
              <PillButton type="submit" size="lg" className="w-full" loading={isSubmitting}>
                {t.submit}
              </PillButton>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
