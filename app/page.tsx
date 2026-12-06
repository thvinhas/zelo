import Link from "next/link";
import { resyncAction } from "@/app/actions";
import { MaintenanceCard } from "@/components/MaintenanceCard";
import { listCategories, listMaintenances } from "@/lib/db/queries";
import type { Maintenance } from "@/lib/db/schema";
import { appTimeZone } from "@/lib/env";
import { groupByDue, todayISO } from "@/lib/schedule";
import { requireUserId } from "@/lib/session";

const NONE = "nenhuma";
const STATUSES = ["atrasadas", "em-dia", "pausadas"] as const;
type Status = (typeof STATUSES)[number];

function hrefFor(c: string | undefined, s: Status | undefined): string {
  const params = new URLSearchParams();
  if (c) params.set("c", c);
  if (s) params.set("s", s);
  const q = params.toString();
  return q ? `/?${q}` : "/";
}

function Section({
  title,
  items,
  today,
  categoryNames,
}: {
  title: string;
  items: Maintenance[];
  today: string;
  categoryNames: Map<string, string>;
}) {
  if (!items.length) return null;
  return (
    <section className="space-y-2">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">{title}</h2>
      <ul className="space-y-2">
        {items.map((m) => (
          <MaintenanceCard key={m.id} m={m} today={today} categoryName={m.categoryId ? categoryNames.get(m.categoryId) : undefined} />
        ))}
      </ul>
    </section>
  );
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={`shrink-0 rounded-full border px-3 py-1 text-sm ${
        active ? "border-stone-900 bg-stone-900 text-white" : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
      }`}
    >
      {children}
    </Link>
  );
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ c?: string | string[]; s?: string | string[] }> }) {
  const userId = await requireUserId();
  const [all, categories] = await Promise.all([listMaintenances(userId), listCategories(userId)]);
  const sp = await searchParams;
  const raw = sp.c;
  const selected = typeof raw === "string" ? raw : undefined;
  const status = STATUSES.find((x) => x === sp.s);
  const categoryNames = new Map(categories.map((c) => [c.id, c.name]));
  const filter =
    selected === NONE ? NONE : selected && categoryNames.has(selected) ? selected : undefined;

  const today = todayISO(appTimeZone());
  const visible = all.filter((m) =>
    filter === undefined ? true : filter === NONE ? m.categoryId == null : m.categoryId === filter,
  );
  const groups = groupByDue(
    visible.filter((m) => m.active),
    today,
  );
  const paused = visible.filter((m) => !m.active);
  const emDia = [...groups.proximos, ...groups.depois];
  const show = (s: Status) => status === undefined || status === s;
  const pending = all.filter((m) => m.syncStatus === "pendente").length;
  const countFor = (id: string | null) => all.filter((m) => (m.categoryId ?? null) === id).length;
  const uncategorized = countFor(null);
  const spentLabel = filter && filter !== NONE ? categoryNames.get(filter) : undefined;

  if (!all.length) {
    return (
      <div className="mt-16 space-y-4 text-center">
        <p className="text-stone-500">Nenhuma manutenção ainda.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/kits" className="inline-block rounded-md bg-emerald-600 px-4 py-2 font-medium text-white">
            Começar com um kit (Carro, Casa)
          </Link>
          <Link href="/nova" className="inline-block rounded-md border border-stone-300 px-4 py-2 font-medium">
            Cadastrar uma
          </Link>
        </div>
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

      {categories.length > 0 && (
        <nav aria-label="Categorias" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          <Chip href={hrefFor(undefined, status)} active={filter === undefined}>
            Todas · {all.length}
          </Chip>
          {categories.map((c) => (
            <Chip key={c.id} href={hrefFor(c.id, status)} active={filter === c.id}>
              {c.name} · {countFor(c.id)}
            </Chip>
          ))}
          {uncategorized > 0 && (
            <Chip href={hrefFor(NONE, status)} active={filter === NONE}>
              Sem categoria · {uncategorized}
            </Chip>
          )}
        </nav>
      )}

      <nav aria-label="Situação" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        <Chip href={hrefFor(filter, undefined)} active={status === undefined}>
          Todas · {visible.length}
        </Chip>
        <Chip href={hrefFor(filter, "atrasadas")} active={status === "atrasadas"}>
          <span className="text-red-600">●</span> Atrasadas · {groups.atrasadas.length}
        </Chip>
        <Chip href={hrefFor(filter, "em-dia")} active={status === "em-dia"}>
          <span className="text-emerald-600">●</span> Em dia · {emDia.length}
        </Chip>
        {paused.length > 0 && (
          <Chip href={hrefFor(filter, "pausadas")} active={status === "pausadas"}>
            Pausadas · {paused.length}
          </Chip>
        )}
      </nav>

      {spentLabel && (
        <h1 className="text-xl font-semibold">{spentLabel}</h1>
      )}

      {visible.length === 0 && <p className="text-stone-500">Nenhuma manutenção nesta categoria.</p>}

      {status === "atrasadas" && visible.length > 0 && groups.atrasadas.length === 0 && (
        <p className="text-emerald-700">Nada atrasado aqui. Tudo em dia!</p>
      )}
      {status === "em-dia" && visible.length > 0 && emDia.length === 0 && (
        <p className="text-stone-500">Nenhuma manutenção em dia.</p>
      )}

      {show("atrasadas") && <Section title="Atrasadas" items={groups.atrasadas} today={today} categoryNames={categoryNames} />}
      {show("em-dia") && <Section title="Próximos 30 dias" items={groups.proximos} today={today} categoryNames={categoryNames} />}
      {show("em-dia") && <Section title="Depois" items={groups.depois} today={today} categoryNames={categoryNames} />}
      {show("pausadas") && <Section title="Pausadas" items={paused} today={today} categoryNames={categoryNames} />}
    </div>
  );
}
