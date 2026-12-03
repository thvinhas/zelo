import Link from "next/link";
import type { Maintenance } from "@/lib/db/schema";
import { TYPE_LABELS } from "@/lib/domain";
import { formatDateBR, relativeDays } from "@/lib/format";
import { daysBetween } from "@/lib/schedule";

export function MaintenanceCard({ m, today, categoryName }: { m: Maintenance; today: string; categoryName?: string }) {
  const days = daysBetween(today, m.nextDueAt);
  return (
    <li className="flex items-center justify-between gap-3 rounded-lg border border-stone-200 bg-white p-4">
      <Link href={`/m/${m.id}`} className="min-w-0 flex-1">
        <p className="truncate font-medium">{m.name}</p>
        <p className="text-sm text-stone-500">
          {categoryName && <span className="font-medium text-stone-600">{categoryName} · </span>}
          {TYPE_LABELS[m.type]} · {formatDateBR(m.nextDueAt)} ·{" "}
          <span className={days < 0 ? "font-medium text-red-600" : ""}>{relativeDays(days)}</span>
          {m.syncStatus === "pendente" && <span className="text-amber-600"> · não sincronizado</span>}
        </p>
      </Link>
      {m.active && (
        <Link
          href={`/m/${m.id}/feito`}
          className="shrink-0 rounded-md border border-stone-300 px-3 py-1.5 text-sm font-medium hover:bg-stone-50"
        >
          Feito
        </Link>
      )}
    </li>
  );
}
