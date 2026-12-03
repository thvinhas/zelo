"use client";

import { useActionState } from "react";
import type { FormState } from "@/lib/form-state";

export function RenameCategory({
  action,
  name,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  name: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="space-y-1">
      <div className="flex gap-2">
        <input
          name="name"
          aria-label={`Novo nome para ${name}`}
          defaultValue={state?.values?.name ?? name}
          key={state?.values?.name ?? name}
          maxLength={40}
          required
          className="w-full rounded-md border border-stone-300 bg-white px-3 py-1.5 text-sm"
        />
        <button disabled={pending} className="shrink-0 rounded-md border border-stone-300 px-3 py-1.5 text-sm disabled:opacity-60">
          {pending ? "Salvando…" : "Renomear"}
        </button>
      </div>
      {state?.error && <p className="text-sm text-red-700">{state.error}</p>}
    </form>
  );
}
