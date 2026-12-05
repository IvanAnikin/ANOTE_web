import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { NoteDetail } from "@/components/app/NoteDetail";
import { getSessionUser } from "@/lib/server/auth";
import { getNote } from "@/lib/server/notes-store";

export const metadata: Metadata = { title: "Zpráva" };
export const dynamic = "force-dynamic";

export default async function NotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return null;
  if (!/^[0-9a-f-]{8,64}$/i.test(id)) notFound();
  const note = await getNote(user.email, id);
  if (!note) notFound();

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/app"
        className="inline-flex w-fit items-center gap-2 rounded-full py-1 pr-3 text-[15px] font-medium text-text-secondary transition-colors hover:text-ink print:hidden"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Přehled
      </Link>
      <NoteDetail note={note} />
    </div>
  );
}
