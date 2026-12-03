"use client";

import { useActionState, useState } from "react";
import { INTERVAL_UNITS, MAINTENANCE_TYPES, MAX_LEAD_DAYS, TYPE_LABELS } from "@/lib/domain";
import { SCHEDULE_MODES, WEEKEND_DAYS } from "@/lib/schedule";
import type { FormState } from "@/lib/form-state";
import type { MaintenanceFormValues } from "@/lib/form-values";

const input = "w-full rounded-md border border-stone-300 bg-white px-3 py-2";
const label = "block text-sm font-medium text-stone-700 mb-1";

function valuesToInitial(v: Record<string, string>, fallback: MaintenanceFormValues): MaintenanceFormValues {
  const num = (s: string | undefined, d: number) => (s !== undefined && s.trim() !== "" && !Number.isNaN(Number(s)) ? Number(s) : d);
  const type = MAINTENANCE_TYPES.find((t) => t === v.type) ?? fallback.type;
  const intervalUnit = INTERVAL_UNITS.find((u) => u === v.intervalUnit) ?? fallback.intervalUnit;
  return {
    name: v.name ?? "",
    category: v.category ?? null,
    type,
    intervalValue: num(v.intervalValue, fallback.intervalValue),
    intervalUnit,
    leadDays: num(v.leadDays, fallback.leadDays),
    checklist: (v.checklist ?? "").split("\n"),
    providerName: v.providerName ?? null,
    providerPhone: v.providerPhone ?? null,
    estimatedCost: v.estimatedCost ?? null,
    notes: v.notes ?? null,
    lastDoneAt: v.lastDoneAt ? v.lastDoneAt : null,
    scheduleMode: SCHEDULE_MODES.find((m) => m === v.scheduleMode) ?? fallback.scheduleMode,
    anchorDate: v.anchorDate ? v.anchorDate : null,
    weekendOnly: v.weekendOnly === "on",
    weekendDay: WEEKEND_DAYS.find((d) => d === v.weekendDay) ?? fallback.weekendDay,
  };
}

export function MaintenanceForm({
  action,
  initial,
  submitLabel,
  categories,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  initial: MaintenanceFormValues;
  submitLabel: string;
  categories: string[];
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  // After a server-side validation error React resets the form; re-seed the fields from the submitted values.
  const values = state?.values;
  const defaults = values ? valuesToInitial(values, initial) : initial;
  return (
    <MaintenanceFields
      key={values ? JSON.stringify(values) : "initial"}
      formAction={formAction}
      pending={pending}
      error={state?.error}
      initial={defaults}
      submitLabel={submitLabel}
      categories={categories}
    />
  );
}

function MaintenanceFields({
  formAction,
  pending,
  error,
  initial,
  submitLabel,
  categories,
}: {
  formAction: (formData: FormData) => void;
  pending: boolean;
  error?: string;
  initial: MaintenanceFormValues;
  submitLabel: string;
  categories: string[];
}) {
  const [knowsLastDone, setKnowsLastDone] = useState(initial.lastDoneAt != null);
  const [fixedDate, setFixedDate] = useState(initial.scheduleMode === "data_fixa");
  const [weekendOnly, setWeekendOnly] = useState(initial.weekendOnly);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label className={label} htmlFor="name">Nome</label>
        <input id="name" name="name" required maxLength={120} defaultValue={initial.name} className={input} />
      </div>

      <div>
        <label className={label} htmlFor="category">Categoria</label>
        <input
          id="category"
          name="category"
          list="category-options"
          maxLength={40}
          defaultValue={initial.category ?? ""}
          placeholder="ex.: Carro, Casa (deixe vazio para nenhuma)"
          autoComplete="off"
          className={input}
        />
        <datalist id="category-options">
          {categories.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <p className="mt-1 text-xs text-stone-500">Escolha uma existente ou digite um nome novo para criar.</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={label} htmlFor="type">Tipo</label>
          <select id="type" name="type" defaultValue={initial.type} className={input}>
            {MAINTENANCE_TYPES.map((t) => (
              <option key={t} value={t}>{TYPE_LABELS[t]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="leadDays">Avisar quantos dias antes</label>
          <input id="leadDays" name="leadDays" type="number" min={1} max={MAX_LEAD_DAYS} defaultValue={initial.leadDays} className={input} />
        </div>
      </div>

      <div>
        <span className={label}>Frequência</span>
        <div className="flex gap-2">
          <span className="self-center text-sm text-stone-600">a cada</span>
          <input name="intervalValue" type="number" min={1} max={365} defaultValue={initial.intervalValue} className={`${input} w-24`} aria-label="Quantidade" />
          <select name="intervalUnit" defaultValue={initial.intervalUnit} className={input} aria-label="Unidade">
            {INTERVAL_UNITS.map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </div>
      </div>

      <fieldset className="space-y-2 rounded-lg border border-stone-200 bg-stone-50 p-3">
        <legend className="px-1 text-sm font-medium text-stone-700">Quando vence</legend>
        <label className="flex items-start gap-2 text-sm">
          <input type="radio" name="scheduleMode" value="apos_feito" checked={!fixedDate} onChange={() => setFixedDate(false)} className="mt-1" />
          <span>
            Contando da última vez que fiz
            <span className="block text-stone-500">ex.: troca de filtro a cada 6 meses depois da última troca</span>
          </span>
        </label>
        <label className="flex items-start gap-2 text-sm">
          <input type="radio" name="scheduleMode" value="data_fixa" checked={fixedDate} onChange={() => setFixedDate(true)} className="mt-1" />
          <span>
            Sempre numa data fixa
            <span className="block text-stone-500">ex.: seguro ou motor tax que vencem todo 15/03, não importa quando paguei</span>
          </span>
        </label>
        {fixedDate && (
          <div className="pl-6">
            <label className={label} htmlFor="anchorDate">Próximo vencimento</label>
            <input type="date" id="anchorDate" name="anchorDate" required defaultValue={initial.anchorDate ?? ""} className={`${input} w-auto`} />
            <p className="mt-1 text-xs text-stone-500">Depois repete nesse mesmo dia, conforme a frequência acima.</p>
          </div>
        )}
        <label className="flex items-start gap-2 border-t border-stone-200 pt-2 text-sm">
          <input
            type="checkbox"
            name="weekendOnly"
            checked={weekendOnly}
            onChange={(e) => setWeekendOnly(e.target.checked)}
            className="mt-1"
          />
          <span>
            Só em fim de semana
            <span className="block text-stone-500">se cair de segunda a sexta, passa pro fim de semana seguinte</span>
          </span>
        </label>
        {weekendOnly ? (
          <div className="pl-6">
            <label className={label} htmlFor="weekendDay">Qual dia</label>
            <select id="weekendDay" name="weekendDay" defaultValue={initial.weekendDay} className={`${input} w-auto`}>
              <option value="qualquer">Sábado ou domingo (dia de semana vai pro sábado)</option>
              <option value="sabado">Sempre sábado</option>
              <option value="domingo">Sempre domingo</option>
            </select>
          </div>
        ) : (
          <input type="hidden" name="weekendDay" value={initial.weekendDay} />
        )}
      </fieldset>

      {!fixedDate && (
      <div>
        <span className={label}>Última vez feita</span>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <label className="flex items-center gap-1.5">
            <input type="radio" checked={!knowsLastDone} onChange={() => setKnowsLastDone(false)} /> Nunca / não sei
          </label>
          <label className="flex items-center gap-1.5">
            <input type="radio" checked={knowsLastDone} onChange={() => setKnowsLastDone(true)} /> Em
          </label>
          {knowsLastDone ? (
            <input type="date" name="lastDoneAt" required defaultValue={initial.lastDoneAt ?? ""} className={`${input} w-auto`} />
          ) : (
            <input type="hidden" name="lastDoneAt" value="" />
          )}
        </div>
      </div>
      )}

      <div>
        <label className={label} htmlFor="checklist">Checklist (um item por linha)</label>
        <textarea id="checklist" name="checklist" rows={4} defaultValue={initial.checklist.join("\n")} className={input} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={label} htmlFor="providerName">Fornecedor</label>
          <input id="providerName" name="providerName" maxLength={500} defaultValue={initial.providerName ?? ""} className={input} />
        </div>
        <div>
          <label className={label} htmlFor="providerPhone">Telefone</label>
          <input id="providerPhone" name="providerPhone" type="tel" maxLength={500} defaultValue={initial.providerPhone ?? ""} className={input} />
        </div>
      </div>

      <div>
        <label className={label} htmlFor="estimatedCost">Custo estimado (€)</label>
        <input id="estimatedCost" name="estimatedCost" inputMode="decimal" defaultValue={initial.estimatedCost ?? ""} className={input} />
      </div>

      <div>
        <label className={label} htmlFor="notes">Observações</label>
        <textarea id="notes" name="notes" rows={2} maxLength={500} defaultValue={initial.notes ?? ""} className={input} />
      </div>

      {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <button disabled={pending} className="w-full rounded-md bg-emerald-600 px-4 py-2.5 font-medium text-white disabled:opacity-60">
        {pending ? "Salvando…" : submitLabel}
      </button>
    </form>
  );
}
