"use client";

import { useActionState, useState } from "react";
import { intervalLabel } from "@/lib/format";
import type { FormState } from "@/lib/form-state";
import type { Kit } from "@/lib/kits";

const input = "w-full rounded-md border border-stone-300 bg-white px-3 py-2";

export function KitForm({
  action,
  kit,
  categories,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  kit: Kit;
  categories: string[];
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const v = state?.values;
  const [selected, setSelected] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(kit.items.map((i) => [i.key, v ? v[`sel_${i.key}`] === "on" : i.suggested])),
  );
  const count = Object.values(selected).filter(Boolean).length;

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-stone-700" htmlFor="category">
          Categoria
        </label>
        <input
          id="category"
          name="category"
          list="kit-category-options"
          maxLength={40}
          defaultValue={v?.category ?? kit.defaultCategory}
          className={input}
        />
        <datalist id="kit-category-options">
          {categories.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <p className="mt-1 text-xs text-stone-500">Tem mais de um carro? Use um nome por carro, tipo &ldquo;Honda Fit&rdquo;.</p>
      </div>

      <ul className="space-y-2">
        {kit.items.map((item) => {
          const on = selected[item.key];
          const fixed = item.scheduleMode === "data_fixa";
          return (
            <li key={item.key} className={`rounded-lg border p-3 ${on ? "border-emerald-300 bg-white" : "border-stone-200 bg-stone-50"}`}>
              <label className="flex items-start gap-2">
                <input
                  type="checkbox"
                  name={`sel_${item.key}`}
                  checked={on}
                  onChange={(e) => setSelected((s) => ({ ...s, [item.key]: e.target.checked }))}
                  className="mt-1"
                />
                <span className="min-w-0">
                  <span className="font-medium">{item.name}</span>
                  <span className="block text-sm text-stone-500">
                    {intervalLabel(item.intervalValue, item.intervalUnit)}
                    {fixed ? " · data fixa" : " · depois da última vez"}
                    {item.weekendOnly && " · fim de semana"}
                  </span>
                  {item.hint && <span className="block text-xs text-stone-400">{item.hint}</span>}
                </span>
              </label>
              {on && (
                <div className="mt-2 pl-6">
                  <label className="mb-1 block text-xs font-medium text-stone-600" htmlFor={`date_${item.key}`}>
                    {fixed ? "Próximo vencimento" : "Última vez que fez (opcional)"}
                  </label>
                  <input
                    type="date"
                    id={`date_${item.key}`}
                    name={`date_${item.key}`}
                    required={fixed}
                    defaultValue={v?.[`date_${item.key}`] ?? ""}
                    className={`${input} w-auto`}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {state?.error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}

      <button disabled={pending || count === 0} className="w-full rounded-md bg-emerald-600 px-4 py-2.5 font-medium text-white disabled:opacity-60">
        {pending ? "Criando e agendando…" : `Criar ${count} manutenç${count === 1 ? "ão" : "ões"}`}
      </button>
    </form>
  );
}
