import Link from "next/link";
import { resyncAction } from "@/app/actions";
import { MaintenanceCard } from "@/components/MaintenanceCard";
import { listMaintenances } from "@/lib/db/queries";
import type { Maintenance } from "@/lib/db/schema";
import { appTimeZone } from "@/lib/env";
import { groupByDue, todayISO } from "@/lib/schedule";
import { requireUserId } from "@/lib/session";

function Section({ title, items, today }: { title: string; items: Maintenance[]; today: string }) {
  if (!items.length) return null;
  return (
    <section className="space-y-2">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">{title}</h2>
      <ul className="space-y-2">
        {items.map((m) => (
          <MaintenanceCard key={m.id} m={m} today={today} />
        ))}
      </ul>
    </section>
  );
}

export default async function Dashboard() {
  const userId = await requireUserId();
  const all = await listMaintenances(userId);
  const today = todayISO(appTimeZone());
  const groups = groupByDue(
    all.filter((m) => m.active),
    today,
  );
  const paused = all.filter((m) => !m.active);
  const pending = all.filter((m) => m.syncStatus === "pendente").length;

  if (!all.length) {
    return (
      <div className="mt-16 space-y-4 text-center">
        <p className="text-stone-500">Nenhuma manutenção ainda.</p>
        <Link href="/nova" className="inline-block rounded-md bg-emerald-600 px-4 py-2 font-medium text-white">
          Cadastrar a primeira
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {pending > 0 && (
        <form action={resyncAction} className="flex items-center justify-between rounded-md bg-amber-50 p-3 text-sm text-amber-800">
          <span>{pending} manutenção(ões) não sincronizada(s) com o Google Agenda.</span>
          <button className="font-medium underline">Sincronizar de novo</button>
        </form>
      )}
      <Section title="Atrasadas" items={groups.atrasadas} today={today} />
      <Section title="Próximos 30 dias" items={groups.proximos} today={today} />
      <Section title="Depois" items={groups.depois} today={today} />
      <Section title="Pausadas" items={paused} today={today} />
    </div>
  );
}
