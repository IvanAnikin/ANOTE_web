"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Check, Copy, Download, Globe, Printer, RotateCcw, Smartphone, Sparkles, Trash2 } from "lucide-react";
import { PillButton } from "@/components/ui/Pill";
import { SwapRolesButton, TranscriptText } from "@/components/ui/Transcript";
import { dayKey, formatDateTime, formatDuration, formatTime, plural } from "@/lib/app-format";
import { noteTitle, type SyncNote } from "@/lib/notes-core";
import { canSwapRoles } from "@/lib/speakers";
import { cn } from "@/lib/utils";

type Tab = "report" | "transcript";

export function NoteDetail({ note }: { note: SyncNote & { source: string } }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>(note.report.trim() ? "report" : "transcript");
  const [saved, setSaved] = useState(note.report);
  const [text, setText] = useState(note.report);
  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  // The transcript changes here only when the speaker roles are swapped.
  const [transcript, setTranscript] = useState(note.transcript);
  const [swapping, setSwapping] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dirty = text !== saved;

  // Grow the editor with its text (no inner scrollbar).
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [text, tab]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(t);
  }, [message]);

  const save = useCallback(async () => {
    if (!dirty || saving) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/notes/${note.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ report: text }),
      });
      if (res.status === 401) {
        window.location.assign("/app/prihlaseni");
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      setSaved(text);
      setMessage({ tone: "ok", text: "Změny jsou uložené. Do telefonu se dostanou při příští synchronizaci." });
      router.refresh();
    } catch {
      setMessage({ tone: "error", text: "Uložení se nepovedlo. Zkuste to prosím znovu." });
    } finally {
      setSaving(false);
    }
  }, [dirty, saving, note.id, text, router]);

  // Cmd/Ctrl+S saves.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void save();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [save]);

  const visibleText = tab === "report" ? text : transcript;

  async function copy() {
    try {
      await navigator.clipboard.writeText(visibleText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setMessage({ tone: "error", text: "Kopírování prohlížeč nepovolil." });
    }
  }

  function download() {
    const stamp = `${dayKey(note.created_at)}-${formatTime(note.created_at).replace(":", "")}`;
    const name = `ANOTE-${stamp}-${tab === "report" ? "zprava" : "prepis"}.txt`;
    const blob = new Blob([visibleText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /** Swap "Lékař" and "Pacient" in the saved transcript (the words stay as recorded). */
  async function swapSpeakers() {
    if (swapping) return;
    setSwapping(true);
    try {
      const res = await fetch(`/api/notes/${note.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ swap_speakers: true }),
      });
      if (res.status === 401) {
        window.location.assign("/app/prihlaseni");
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { note?: { transcript?: string } };
      if (!res.ok || typeof data.note?.transcript !== "string") throw new Error(String(res.status));
      setTranscript(data.note.transcript);
      setMessage({
        tone: "ok",
        text: "Lékař a pacient jsou prohození. Zpráva vznikla z původního přepisu, můžete ji vygenerovat znovu.",
      });
      router.refresh();
    } catch {
      setMessage({ tone: "error", text: "Prohození se nepovedlo. Zkuste to prosím znovu." });
    } finally {
      setSwapping(false);
    }
  }

  async function regenerate() {
    if (!transcript.trim() || regenerating) return;
    if (dirty && !window.confirm("Neuložené úpravy zprávy se přepíšou novou verzí. Pokračovat?")) return;
    setRegenerating(true);
    setTab("report");
    try {
      const res = await fetch("/api/app/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript, visit_type: note.visit_type }),
      });
      if (res.status === 401) {
        window.location.assign("/app/prihlaseni");
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { report?: string };
      if (!res.ok || !data.report) throw new Error(String(res.status));
      setText(data.report);
      setMessage({ tone: "ok", text: "Nová verze zprávy je připravená. Zkontrolujte ji a uložte." });
    } catch {
      setMessage({ tone: "error", text: "Zprávu se nepodařilo vygenerovat. Zkuste to prosím znovu." });
    } finally {
      setRegenerating(false);
    }
  }

  async function remove() {
    setDeleting(true);
    try {
      const res = await fetch(`/api/notes/${note.id}`, { method: "DELETE" });
      if (!res.ok && res.status !== 404) throw new Error(String(res.status));
      window.location.assign("/app");
    } catch {
      setDeleting(false);
      setConfirmDelete(false);
      setMessage({ tone: "error", text: "Smazání se nepovedlo. Zkuste to prosím znovu." });
    }
  }

  const SourceIcon = note.source === "web" ? Globe : Smartphone;

  return (
    <article className={cn("flex flex-col gap-6", dirty && "pb-24")}>
      <header className="flex flex-col gap-3">
        <h1 className="display-tight text-[clamp(2rem,5.5vw,3.2rem)] text-ink">{noteTitle(note.visit_type)}</h1>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-text-secondary">
          <span className="tabular">{formatDateTime(note.created_at)}</span>
          {note.duration_seconds > 0 && (
            <>
              <span aria-hidden="true" className="text-text-tertiary">·</span>
              <span className="tabular">{formatDuration(note.duration_seconds)}</span>
            </>
          )}
          {note.word_count > 0 && (
            <>
              <span aria-hidden="true" className="text-text-tertiary">·</span>
              <span className="tabular">
                {note.word_count} {plural(note.word_count, "slovo", "slova", "slov")}
              </span>
            </>
          )}
          <span aria-hidden="true" className="text-text-tertiary">·</span>
          <span className="inline-flex items-center gap-1.5">
            <SourceIcon className="size-4" aria-hidden="true" />
            {note.source === "web" ? "Nahráno na webu" : "Z mobilní aplikace"}
          </span>
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div
          role="tablist"
          aria-label="Obsah"
          className="inline-flex w-fit rounded-full border border-border bg-white p-1.5 shadow-[var(--shadow-sm)]"
        >
          {(["report", "transcript"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              id={`tab-${t}`}
              aria-selected={tab === t}
              aria-controls={`panel-${t}`}
              onClick={() => setTab(t)}
              className={cn(
                "h-10 cursor-pointer rounded-full px-5 text-[15px] font-semibold transition-colors duration-300",
                tab === t ? "bg-ink text-white" : "text-text-secondary hover:text-ink",
              )}
            >
              {t === "report" ? "Zpráva" : "Přepis"}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <ToolButton onClick={copy} label={copied ? "Zkopírováno" : "Kopírovat"} disabled={!visibleText.trim()}>
            {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
          </ToolButton>
          <ToolButton onClick={download} label="Stáhnout" disabled={!visibleText.trim()}>
            <Download className="size-4" />
          </ToolButton>
          <ToolButton onClick={() => window.print()} label="Tisk" disabled={!visibleText.trim()}>
            <Printer className="size-4" />
          </ToolButton>
          <ToolButton onClick={() => setConfirmDelete(true)} label="Smazat" danger>
            <Trash2 className="size-4" />
          </ToolButton>
        </div>
      </div>

      {message && (
        <p
          role={message.tone === "error" ? "alert" : "status"}
          className={cn(
            "rounded-[20px] px-4 py-3 text-[15px] print:hidden",
            message.tone === "error" ? "bg-error/[0.07] text-[#b91c1c]" : "bg-primary/[0.08] text-primary-dark",
          )}
        >
          {message.text}
        </p>
      )}

      {/* Print header (paper only) */}
      <div className="hidden print:block">
        <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-text-secondary">
          ANOTE · {tab === "report" ? "Lékařská zpráva" : "Přepis rozhovoru"}
        </p>
      </div>

      {tab === "report" ? (
        <section
          id="panel-report"
          role="tabpanel"
          aria-labelledby="tab-report"
          className="relative rounded-[28px] border border-border bg-white shadow-[var(--shadow-sm)] transition-[border-color,box-shadow] duration-300 has-[textarea:focus]:border-primary has-[textarea:focus]:ring-4 has-[textarea:focus]:ring-primary/15 print:rounded-none print:border-0 print:shadow-none"
        >
          {regenerating && (
            <div className="absolute inset-x-0 top-0 h-1 overflow-hidden rounded-t-[28px]" aria-hidden="true">
              <div className="h-full w-1/3 animate-[app-progress_1.2s_ease-in-out_infinite] rounded-full bg-primary" />
            </div>
          )}
          <label htmlFor="report-editor" className="sr-only">
            Text zprávy
          </label>
          <textarea
            id="report-editor"
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck
            lang="cs"
            // The card shows focus (has-[textarea:focus]); the global :focus-visible
            // outline is unlayered CSS, so only an inline style can switch it off here.
            style={{ outline: "none" }}
            placeholder={
              transcript.trim()
                ? "Zpráva je prázdná. Můžete ji napsat sem, nebo nechat vygenerovat z přepisu."
                : "Zpráva je prázdná."
            }
            className="block min-h-[18rem] w-full resize-none rounded-[28px] bg-transparent px-5 py-5 text-[16px] leading-[1.7] text-ink placeholder:text-text-tertiary sm:px-8 sm:py-7 print:hidden"
          />
          <div className="hidden whitespace-pre-wrap text-[12pt] leading-[1.5] text-black print:block">{text}</div>
        </section>
      ) : (
        <section
          id="panel-transcript"
          role="tabpanel"
          aria-labelledby="tab-transcript"
          className="rounded-[28px] border border-border bg-white px-5 py-5 shadow-[var(--shadow-sm)] sm:px-8 sm:py-7 print:rounded-none print:border-0 print:p-0 print:shadow-none"
        >
          {transcript.trim() ? (
            <TranscriptText
              text={transcript}
              className="text-[16px] leading-[1.75] text-ink print:text-[12pt] print:text-black"
            />
          ) : (
            <p className="text-[15px] text-text-secondary">Tahle zpráva nemá uložený přepis.</p>
          )}
        </section>
      )}

      {tab === "transcript" && canSwapRoles(transcript) && (
        <div className="flex flex-col gap-1 print:hidden">
          <SwapRolesButton
            onClick={swapSpeakers}
            disabled={swapping}
            label={swapping ? "Prohazuji…" : "Prohodit lékaře a pacienta"}
            className="w-fit"
          />
          <p className="px-3 text-[13.5px] text-text-tertiary">
            Kdo mluví, pozná ANOTE podle hlasu. Když role zamění, prohoďte je tady.
          </p>
        </div>
      )}

      {tab === "report" && transcript.trim() && (
        <div className="print:hidden">
          <button
            type="button"
            onClick={regenerate}
            disabled={regenerating}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-3 text-[14px] font-semibold text-primary-dark transition-colors hover:bg-primary/[0.08] disabled:cursor-wait disabled:opacity-60"
          >
            <Sparkles className="size-4" aria-hidden="true" />
            {regenerating ? "Generuji novou verzi…" : "Vygenerovat zprávu znovu z přepisu"}
          </button>
        </div>
      )}

      {/* Save bar */}
      {dirty && (
        <div className="fixed inset-x-3 bottom-[92px] z-40 mx-auto flex max-w-[40rem] items-center justify-between gap-3 rounded-full border border-white/70 bg-white/90 py-2 pl-5 pr-2 shadow-[var(--shadow-xl)] backdrop-blur-xl md:bottom-6 print:hidden">
          <span className="text-[15px] font-medium text-ink">Neuložené změny</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setText(saved)}
              className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full px-4 text-[15px] font-semibold text-text-secondary transition-colors hover:bg-ink/[0.05] hover:text-ink"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Zahodit
            </button>
            <PillButton onClick={save} loading={saving} knob={false}>
              Uložit
            </PillButton>
          </div>
        </div>
      )}

      {confirmDelete && (
        <ConfirmDialog
          busy={deleting}
          onCancel={() => setConfirmDelete(false)}
          onConfirm={remove}
        />
      )}
    </article>
  );
}

function ToolButton({
  onClick,
  label,
  children,
  disabled,
  danger,
}: {
  onClick: () => void;
  label: string;
  children: React.ReactNode;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-border bg-white px-3 text-[14px] sm:h-10 sm:min-w-0 sm:px-3.5 font-semibold shadow-[var(--shadow-sm)] transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-50",
        danger ? "text-[#b91c1c] hover:border-error/40 hover:bg-error/[0.05]" : "text-ink hover:border-ink/25",
      )}
    >
      <span aria-hidden="true">{children}</span>
      {/* Icon-only on phones so the four actions fit one row. */}
      <span className="hidden sm:inline" aria-hidden="true">
        {label}
      </span>
    </button>
  );
}

function ConfirmDialog({ busy, onCancel, onConfirm }: { busy: boolean; onCancel: () => void; onConfirm: () => void }) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onCancel]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center print:hidden">
      <div className="absolute inset-0 bg-ink/30 backdrop-blur-sm" onClick={onCancel} aria-hidden="true" />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        aria-describedby="delete-desc"
        className="animate-fade-in relative w-full max-w-[28rem] rounded-[28px] border border-border bg-white p-6 shadow-[var(--shadow-xl)] sm:p-8"
      >
        <h2 id="delete-title" className="display-tight text-[26px] text-ink">
          Smazat zprávu?
        </h2>
        <p id="delete-desc" className="mt-3 text-[15px] leading-relaxed text-text-secondary">
          Zpráva i přepis zmizí z webu. Z telefonu se smažou při jeho příští synchronizaci. Tohle nejde vrátit.
        </p>
        <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="h-11 cursor-pointer rounded-full border border-border px-5 text-[15px] font-semibold text-ink transition-colors hover:border-ink/25"
          >
            Ponechat
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            aria-busy={busy || undefined}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#b91c1c] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#991b1b] disabled:opacity-60"
          >
            {busy && <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />}
            Smazat zprávu
          </button>
        </div>
      </div>
    </div>
  );
}
