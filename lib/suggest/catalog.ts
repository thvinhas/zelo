import type { Suggestion } from "./schema";

type Template = { keywords: string[]; suggestion: Omit<Suggestion, "name"> };

const CATALOG: Template[] = [
  {
    keywords: ["ar condicionado", "ar-condicionado", "split"],
    suggestion: { type: "limpeza", intervalValue: 6, intervalUnit: "meses", leadDays: 14, estimatedCost: 250,
      checklist: ["Limpar filtros", "Higienizar serpentina", "Verificar dreno", "Checar gás"] },
  },
  {
    keywords: ["caixa d'agua", "caixa dagua", "caixa de agua", "reservatorio"],
    suggestion: { type: "limpeza", intervalValue: 6, intervalUnit: "meses", leadDays: 14, estimatedCost: 300,
      checklist: ["Fechar registro", "Esvaziar", "Escovar paredes", "Desinfetar com cloro", "Enxaguar e encher"] },
  },
  {
    keywords: ["extintor"],
    suggestion: { type: "renovacao", intervalValue: 12, intervalUnit: "meses", leadDays: 28, estimatedCost: 80,
      checklist: ["Verificar validade da carga", "Recarregar", "Conferir selo do Inmetro"] },
  },
  {
    keywords: ["filtro de agua", "purificador", "refil"],
    suggestion: { type: "renovacao", intervalValue: 6, intervalUnit: "meses", leadDays: 7, estimatedCost: 120,
      checklist: ["Trocar refil", "Higienizar reservatório"] },
  },
  {
    keywords: ["dedetiza", "praga", "cupim", "barata"],
    suggestion: { type: "servico", intervalValue: 6, intervalUnit: "meses", leadDays: 14, estimatedCost: 350,
      checklist: ["Agendar empresa", "Guardar alimentos", "Afastar pets no dia"] },
  },
  {
    keywords: ["revisao", "carro", "oleo"],
    suggestion: { type: "servico", intervalValue: 6, intervalUnit: "meses", leadDays: 14, estimatedCost: 600,
      checklist: ["Troca de óleo", "Filtros", "Freios", "Pneus e calibragem"] },
  },
  {
    keywords: ["calha"],
    suggestion: { type: "limpeza", intervalValue: 6, intervalUnit: "meses", leadDays: 14, estimatedCost: 200,
      checklist: ["Remover folhas", "Testar escoamento", "Verificar vedação"] },
  },
  {
    keywords: ["pintura", "pintar"],
    suggestion: { type: "renovacao", intervalValue: 5, intervalUnit: "anos", leadDays: 28, estimatedCost: null,
      checklist: ["Orçar com pintores", "Escolher cores", "Comprar material"] },
  },
  {
    keywords: ["aquecedor", "boiler"],
    suggestion: { type: "inspecao", intervalValue: 12, intervalUnit: "meses", leadDays: 14, estimatedCost: 200,
      checklist: ["Verificar queimador", "Checar vazamentos", "Testar válvula de segurança"] },
  },
  {
    keywords: ["eletrica", "quadro de luz", "disjuntor"],
    suggestion: { type: "inspecao", intervalValue: 2, intervalUnit: "anos", leadDays: 14, estimatedCost: 300,
      checklist: ["Revisar quadro", "Testar disjuntores e DR", "Verificar aquecimento de fios"] },
  },
  {
    keywords: ["portao"],
    suggestion: { type: "servico", intervalValue: 6, intervalUnit: "meses", leadDays: 14, estimatedCost: 180,
      checklist: ["Lubrificar trilho", "Revisar motor", "Testar sensores"] },
  },
];

export function normalize(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

function toTitle(text: string): string {
  const t = text.trim();
  return (t.charAt(0).toUpperCase() + t.slice(1)).slice(0, 120);
}

export function matchCatalog(text: string): Suggestion | null {
  const haystack = normalize(text);
  let best: Template | null = null;
  let bestScore = 0;
  for (const tpl of CATALOG) {
    const score = tpl.keywords.filter((k) => haystack.includes(normalize(k))).length;
    if (score > bestScore) {
      best = tpl;
      bestScore = score;
    }
  }
  if (!best) return null;
  return { name: toTitle(text), ...best.suggestion, checklist: [...best.suggestion.checklist] };
}

export function emptySuggestion(text: string): Suggestion {
  return {
    name: toTitle(text) || "Nova manutenção",
    type: "outro",
    intervalValue: 12,
    intervalUnit: "meses",
    leadDays: 7,
    checklist: [],
    estimatedCost: null,
  };
}
