"use client";

import { useState, useTransition } from "react";
import { createMaintenanceAction, suggestAction } from "@/app/actions";
import { MaintenanceForm } from "@/components/MaintenanceForm";
import { suggestionToValues } from "@/lib/form-values";
import type { SuggestResult } from "@/lib/suggest";
import { emptySuggestion } from "@/lib/suggest/catalog";

const SOURCE_NOTE: Record<SuggestResult["source"], string> = {
  ia: "Sugestão da IA. Revise antes de salvar.",
  catalogo: "IA indisponível. Usei um modelo do catálogo. Revise antes de salvar.",
  vazio: "Sem sugestão para isso. Preencha os campos.",
};

export function NovaClient({ categories }: { categories: string[] }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<SuggestResult | null>(null);
  const [loading, startTransition] = useTransition();

  function onSuggest(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    startTransition(async () => {
      try {
        setResult(await suggestAction(text));
      } catch {
        setResult({ suggestion: emptySuggestion(text), source: "vazio" });
      }
    });
  }

  return (
    <div className="space-y-6">
      <form onSubmit={onSuggest} className="space-y-2">
        <label htmlFor="what" className="block font-medium">O que precisa de manutenção?</label>
        <div className="flex gap-2">
          <input
            id="what"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="ex.: ar condicionado da sala"
            className="w-full rounded-md border border-stone-300 bg-white px-3 py-2"
            autoFocus
          />
          <button disabled={loading} className="shrink-0 rounded-md bg-stone-900 px-4 py-2 font-medium text-white disabled:opacity-60">
            {loading ? "Pensando…" : "Sugerir"}
          </button>
        </div>
        {!result && (
          <button
            type="button"
            onClick={() => setResult({ suggestion: emptySuggestion(text), source: "vazio" })}
            className="text-sm text-stone-500 underline"
          >
            Preencher manualmente
          </button>
        )}
      </form>

      {result && (
        <div className="space-y-4">
          <p className="rounded-md bg-stone-100 p-3 text-sm text-stone-600">{SOURCE_NOTE[result.source]}</p>
          <MaintenanceForm
            key={JSON.stringify(result.suggestion)}
            action={createMaintenanceAction}
            initial={suggestionToValues(result.suggestion)}
            submitLabel="Salvar e agendar"
            categories={categories}
          />
        </div>
      )}
    </div>
  );
}
