import type { Metadata } from "next";
import { History, RefreshCw, ShieldCheck, Smartphone } from "lucide-react";
import { AccountActions } from "@/components/app/AccountActions";
import { initials } from "@/lib/app-format";
import { getSessionUser } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Účet" };
export const dynamic = "force-dynamic";

const EDITION_LABELS: Record<string, string> = {
  dental: "Stomatologie",
  orthopedic: "Ortopedie",
  rehabilitation: "Rehabilitace",
};

export default async function AccountPage() {
  const user = await getSessionUser();
  if (!user) return null;

  const rows = [
    { label: "Jméno", value: user.displayName || "—" },
    { label: "E-mail", value: user.email },
    ...(user.clinic ? [{ label: "Pracoviště", value: user.clinic }] : []),
    { label: "Edice", value: EDITION_LABELS[user.edition] ?? "Obecná" },
  ];

  return (
    <div className="flex flex-col gap-8">
      <header className="flex items-center gap-5">
        <span
          aria-hidden="true"
          className="grid size-16 shrink-0 place-items-center rounded-full bg-ink text-[20px] font-semibold tracking-wide text-white sm:size-20 sm:text-[24px]"
        >
          {initials(user.displayName, user.email)}
        </span>
        <div className="min-w-0">
          <h1 className="display-tight truncate text-[clamp(2rem,5.5vw,3.2rem)] text-ink">{user.displayName || "Účet"}</h1>
          <p className="mt-1 truncate text-[16px] text-text-secondary">{user.email}</p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-[28px] border border-border bg-white p-6 shadow-[var(--shadow-sm)] sm:p-8">
          <h2 className="display-tight text-[24px] text-ink">Údaje účtu</h2>
          <dl className="mt-5 divide-y divide-border">
            {rows.map((r) => (
              <div key={r.label} className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                <dt className="text-[14px] font-medium text-text-secondary">{r.label}</dt>
                <dd className="break-all text-[16px] font-medium text-ink sm:text-right">{r.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-[14px] leading-relaxed text-text-secondary">
            Údaje účtu spravuje ANOTE. Pokud potřebujete něco změnit, napište nám.
          </p>
        </section>

        <AccountActions email={user.email} />

        <section className="rounded-[28px] border border-border bg-white p-6 shadow-[var(--shadow-sm)] sm:p-8 lg:col-span-2">
          <h2 className="display-tight text-[24px] text-ink">Synchronizace s mobilní aplikací</h2>
          <p className="mt-3 max-w-[48rem] text-[16px] leading-relaxed text-text-secondary">
            Web a mobilní aplikace používají stejný účet. Zprávy z telefonu se sem dostanou synchronizací, kterou spustíte
            v aplikaci.
          </p>
          <ul className="mt-6 grid gap-3 md:grid-cols-3">
            <Feature icon={<History className="size-[18px]" />} title="Spuštění">
              V aplikaci otevřete Historii a klepněte na „Synchronizovat s webem“. Potom se nové zprávy nahrávají samy.
            </Feature>
            <Feature icon={<RefreshCw className="size-[18px]" />} title="Oběma směry">
              Úpravu nebo smazání zprávy na webu uvidíte v telefonu po další synchronizaci. Platí nejnovější verze.
            </Feature>
            <Feature icon={<ShieldCheck className="size-[18px]" />} title="Kde jsou data">
              Zprávy a přepisy jsou uložené k vašemu účtu v Microsoft Azure v EU. Zvuk nahrávek se neukládá.
            </Feature>
          </ul>
          <p className="mt-5 flex items-center gap-2 text-[14px] text-text-secondary">
            <Smartphone className="size-4 shrink-0" aria-hidden="true" />
            Bez synchronizace zůstávají zprávy jen v telefonu.
          </p>
        </section>
      </div>
    </div>
  );
}

function Feature({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <li className="rounded-[20px] bg-mist/70 p-5">
      <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-white text-primary-dark shadow-[var(--shadow-sm)]">
        {icon}
      </span>
      <p className="mt-4 text-[16px] font-semibold text-ink">{title}</p>
      <p className="mt-1.5 text-[15px] leading-relaxed text-text-secondary">{children}</p>
    </li>
  );
}
