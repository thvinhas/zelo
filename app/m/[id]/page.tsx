import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteMaintenanceAction, postponeAction, togglePauseAction } from "@/app/actions";
import { ConfirmSubmit } from "@/components/ConfirmSubmit";
import { getCategory, getMaintenance, listLogs } from "@/lib/db/queries";
import { TYPE_LABELS } from "@/lib/domain";
import { appTimeZone } from "@/lib/env";
import { formatMoney, formatDateBR, relativeDays, scheduleLabel, weekdayLabel, whatsappLink } from "@/lib/format";
import { daysBetween, POSTPONE_OPTIONS, todayISO } from "@/lib/schedule";
import { requireUserId } from "@/lib/session";

export default async function DetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await requireUserId();
  const m = await getMaintenance(userId, id);
  if (!m) notFound();
  const [logs, category] = await Promise.all([listLogs(m.id), m.categoryId ? getCategory(userId, m.categoryId) : null]);
  const total = logs.reduce((sum, l) => sum + (l.cost ? Number(l.cost) : 0), 0);
  const days = daysBetween(todayISO(appTimeZone()), m.nextDueAt);

  return (
    <div className="space-y-6">
      <div>
        <Link href={category ? `/?c=${category.id}` : "/"} className="text-sm text-stone-500">
          ← {category ? category.name : "Voltar"}
        </Link>
        <h1 className="mt-2 text-xl font-semibold">{m.name}</h1>
        <p className="text-stone-500">
          {TYPE_LABELS[m.type]} · {scheduleLabel(m)} · aviso {m.leadDays} dia(s) antes
          {!m.active && " · pausada"}
        </p>
      </div>

      <div className="rounded-lg border border-stone-200 bg-white p-4">
        <p className="text-sm text-stone-500">Próxima</p>
        <p className="text-lg font-medium">
          {formatDateBR(m.nextDueAt)} <span className="text-stone-500">({weekdayLabel(m.nextDueAt)})</span> <span className={days < 0 ? "text-red-600" : "text-stone-500"}>({relativeDays(days)})</span>
        </p>
        {m.lastDoneAt && <p className="text-sm text-stone-500">Última: {formatDateBR(m.lastDoneAt)}</p>}
        {m.syncStatus === "pendente" && <p className="mt-2 text-sm text-amber-700">Não sincronizado com o Google Agenda.</p>}
        {m.active && (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Link href={`/m/${m.id}/feito`} className="inline-block rounded-md bg-emerald-600 px-4 py-2 font-medium text-white">
              Marcar como feito
            </Link>
            <form action={postponeAction.bind(null, m.id)} className="flex items-center gap-2">
              <label htmlFor="by" className="sr-only">Adiar por</label>
              <select id="by" name="by" defaultValue="1s" className="rounded-md border border-stone-300 bg-white px-2 py-2 text-sm">
                {Object.entries(POSTPONE_OPTIONS).map(([key, o]) => (
                  <option key={key} value={key}>
                    {o.label}
                  </option>
                ))}
              </select>
              <button className="rounded-md border border-stone-300 px-3 py-2 text-sm font-medium hover:bg-stone-50">Adiar</button>
            </form>
          </div>
        )}
      </div>

      {m.checklist.length > 0 && (
        <section>
          <h2 className="mb-2 font-medium">Checklist</h2>
          <ul className="list-inside list-disc space-y-1 text-stone-700">
            {m.checklist.map((item, i) => (
              <li key={`${i}-${item}`}>{item}</li>
            ))}
          </ul>
        </section>
      )}

      {(m.providerName || m.providerPhone || m.estimatedCost || m.notes) && (
        <section className="space-y-1 text-stone-700">
          {m.providerName && <p>Fornecedor: {m.providerName}</p>}
          {m.providerPhone && (
            <p>
              Telefone:{" "}
              <a href={whatsappLink(m.providerPhone)} target="_blank" rel="noreferrer" className="text-emerald-700 underline">
                {m.providerPhone}
              </a>
            </p>
          )}
          {m.estimatedCost && <p>Custo estimado: {formatMoney(m.estimatedCost)}</p>}
          {m.notes && <p>Obs: {m.notes}</p>}
        </section>
      )}

      <section>
        <h2 className="mb-2 font-medium">Histórico {logs.length > 0 && <span className="text-stone-500">· total {formatMoney(total)}</span>}</h2>
        {logs.length === 0 ? (
          <p className="text-sm text-stone-500">Nenhum registro ainda.</p>
        ) : (
          <ul className="divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
            {logs.map((l) => (
              <li key={l.id} className="flex justify-between gap-3 p-3 text-sm">
                <span>
                  {formatDateBR(l.doneAt)}
                  {l.providerName && ` · ${l.providerName}`}
                  {l.notes && <span className="block text-stone-500">{l.notes}</span>}
                </span>
                <span className="shrink-0">{formatMoney(l.cost)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="flex flex-wrap gap-3 border-t border-stone-200 pt-4 text-sm">
        <Link href={`/m/${m.id}/editar`} className="rounded-md border border-stone-300 px-3 py-1.5">Editar</Link>
        <form action={togglePauseAction.bind(null, m.id)}>
          <button className="rounded-md border border-stone-300 px-3 py-1.5">{m.active ? "Pausar" : "Reativar"}</button>
        </form>
        <form action={deleteMaintenanceAction.bind(null, m.id)}>
          <ConfirmSubmit message="Excluir esta manutenção e o evento no Google Agenda?" className="rounded-md border border-red-300 px-3 py-1.5 text-red-700">
            Excluir
          </ConfirmSubmit>
        </form>
      </div>
    </div>
  );
}
