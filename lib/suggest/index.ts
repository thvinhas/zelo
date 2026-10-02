import { MAX_LEAD_DAYS } from "@/lib/domain";
import { emptySuggestion, matchCatalog } from "./catalog";
import { suggestionSchema, type Suggestion } from "./schema";

export type { Suggestion } from "./schema";
export type AskFn = (text: string) => Promise<unknown>;
export type SuggestResult = { suggestion: Suggestion; source: "ia" | "catalogo" | "vazio" };

function clampAi(raw: unknown): unknown {
  if (raw && typeof raw === "object" && "leadDays" in raw && typeof raw.leadDays === "number") {
    return { ...raw, leadDays: Math.min(MAX_LEAD_DAYS, Math.max(1, Math.round(raw.leadDays))) };
  }
  return raw;
}

export async function suggest(text: string, ask: AskFn | null): Promise<SuggestResult> {
  const clean = text.trim();
  if (ask) {
    try {
      const parsed = suggestionSchema.safeParse(clampAi(await ask(clean)));
      if (parsed.success) return { suggestion: parsed.data, source: "ia" };
    } catch (e) {
      console.warn("Gemini indisponível, usando catálogo", e);
    }
  }
  const fromCatalog = matchCatalog(clean);
  if (fromCatalog) return { suggestion: fromCatalog, source: "catalogo" };
  return { suggestion: emptySuggestion(clean), source: "vazio" };
}
