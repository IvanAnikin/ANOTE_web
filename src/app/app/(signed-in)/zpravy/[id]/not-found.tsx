import { PillLink } from "@/components/ui/Pill";

export default function NoteNotFound() {
  return (
    <div className="mx-auto max-w-[34rem] rounded-[32px] border border-border bg-white p-8 text-center shadow-[var(--shadow-sm)] sm:p-10">
      <h1 className="display-tight text-[clamp(1.8rem,5vw,2.4rem)] text-ink">Zpráva tu není</h1>
      <p className="mt-3 text-[16px] leading-relaxed text-text-secondary">
        Mohla být smazána v aplikaci nebo na webu, nebo patří k jinému účtu.
      </p>
      <div className="mt-7 flex justify-center">
        <PillLink href="/app">Zpět na přehled</PillLink>
      </div>
    </div>
  );
}
