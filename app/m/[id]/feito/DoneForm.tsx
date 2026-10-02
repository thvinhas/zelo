"use client";

import { useActionState } from "react";
import type { FormState } from "@/lib/form-state";

const input = "w-full rounded-md border border-stone-300 bg-white px-3 py-2";
const label = "block text-sm font-medium text-stone-700 mb-1";

export function DoneForm({
  action,
  today,
  defaultProvider,
  defaultCost,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  today: string;
  defaultProvider: string | null;
  defaultCost: string | null;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const v = state?.values;
  return (
    <form key={v ? JSON.stringify(v) : "initial"} action={formAction} className="space-y-4">
      <div>
        <label className={label} htmlFor="doneAt">Data</label>
        <input id="doneAt" name="doneAt" type="date" required max={today} defaultValue={v?.doneAt ?? today} className={input} />
      </div>
      <div>
        <label className={label} htmlFor="cost">Custo (R$)</label>
        <input id="cost" name="cost" inputMode="decimal" defaultValue={v?.cost ?? defaultCost ?? ""} className={input} />
      </div>
      <div>
        <label className={label} htmlFor="providerName">Quem fez</label>
        <input id="providerName" name="providerName" maxLength={500} defaultValue={v?.providerName ?? defaultProvider ?? ""} className={input} />
      </div>
      <div>
        <label className={label} htmlFor="notes">Observação</label>
        <textarea id="notes" name="notes" rows={2} maxLength={500} defaultValue={v?.notes ?? ""} className={input} />
      </div>
      {state?.error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-md bg-emerald-600 px-4 py-2.5 font-medium text-white disabled:opacity-60">
        {pending ? "Salvando…" : "Registrar e reagendar"}
      </button>
    </form>
  );
}
