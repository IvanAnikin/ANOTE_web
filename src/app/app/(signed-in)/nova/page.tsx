import type { Metadata } from "next";
import { NewRecording } from "@/components/app/NewRecording";
import { getSessionUser } from "@/lib/server/auth";
import { visitTypesForEdition } from "@/lib/notes-core";

export const metadata: Metadata = { title: "Nová nahrávka" };
export const dynamic = "force-dynamic";

export default async function NewRecordingPage() {
  const user = await getSessionUser();
  if (!user) return null;
  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="display-tight text-[clamp(2.2rem,6vw,3.6rem)] text-ink">Nová nahrávka</h1>
        <p className="mt-3 max-w-[38rem] text-[17px] leading-relaxed text-text-secondary sm:text-lg">
          Mluvte s pacientem jako obvykle. Přepis se tu objevuje průběžně, zprávu připravíme hned po ukončení.
        </p>
      </header>
      <NewRecording visitTypes={visitTypesForEdition(user.edition)} />
    </div>
  );
}
