import type { Suggestion } from "./schema";

type Template = { keywords: string[]; suggestion: Omit<Suggestion, "name"> };

const CATALOG: Template[] = [
  {
    keywords: ["ar condicionado", "ar-condicionado", "split"],
    suggestion: { category: "Casa", type: "limpeza", intervalValue: 6, intervalUnit: "meses", leadDays: 14, estimatedCost: 150,
      checklist: ["Limpar filtros", "Higienizar serpentina", "Verificar dreno", "Checar gás"] },
  },
  {
    keywords: ["caixa d'agua", "caixa dagua", "caixa de agua", "reservatorio", "water tank", "attic tank"],
    suggestion: { category: "Casa", type: "limpeza", intervalValue: 6, intervalUnit: "meses", leadDays: 14, estimatedCost: 150,
      checklist: ["Fechar registro", "Esvaziar", "Escovar paredes", "Desinfetar com cloro", "Enxaguar e encher"] },
  },
  {
    keywords: ["extintor", "detector de fumaca", "alarme de fumaca", "monoxido", "smoke alarm"],
    suggestion: { category: "Casa", type: "renovacao", intervalValue: 12, intervalUnit: "meses", leadDays: 28, estimatedCost: 40,
      checklist: ["Verificar validade e pressão", "Testar detectores de fumaça e de CO", "Trocar baterias dos detectores"] },
  },
  {
    keywords: ["filtro de agua", "purificador", "refil", "water softener", "abrandador"],
    suggestion: { category: "Casa", type: "renovacao", intervalValue: 6, intervalUnit: "meses", leadDays: 7, estimatedCost: 50,
      checklist: ["Trocar refil", "Higienizar reservatório"] },
  },
  {
    keywords: ["dedetiza", "praga", "cupim", "barata"],
    suggestion: { category: "Casa", type: "servico", intervalValue: 6, intervalUnit: "meses", leadDays: 14, estimatedCost: 150,
      checklist: ["Agendar empresa", "Guardar alimentos", "Afastar pets no dia"] },
  },
  {
    keywords: ["revisao", "carro", "oleo", "service"],
    suggestion: { category: "Carro", type: "servico", intervalValue: 12, intervalUnit: "meses", leadDays: 14, estimatedCost: 250,
      checklist: ["Troca de óleo", "Filtros", "Freios", "Pneus e calibragem"] },
  },
  {
    keywords: ["nct", "inspecao do carro", "vistoria"],
    suggestion: { category: "Carro", type: "inspecao", intervalValue: 2, intervalUnit: "anos", leadDays: 28, estimatedCost: 55,
      checklist: ["Agendar no ncts.ie", "Checar luzes, pneus e para-brisa", "Levar documentos do carro"] },
  },
  {
    keywords: ["motor tax", "imposto do carro", "road tax"],
    suggestion: { category: "Carro", type: "renovacao", intervalValue: 12, intervalUnit: "meses", leadDays: 14, estimatedCost: null,
      checklist: ["Pegar o PIN no aviso de renovação", "Pagar em motortax.ie", "Colocar o disco no para-brisa"] },
  },
  {
    keywords: ["seguro"],
    suggestion: { category: "Seguros", type: "renovacao", intervalValue: 12, intervalUnit: "meses", leadDays: 28, estimatedCost: null,
      checklist: ["Pedir cotações", "Comparar coberturas", "Renovar ou trocar de seguradora"] },
  },
  {
    keywords: ["calha", "gutter"],
    suggestion: { category: "Casa", type: "limpeza", intervalValue: 6, intervalUnit: "meses", leadDays: 14, estimatedCost: 120,
      checklist: ["Remover folhas", "Testar escoamento", "Verificar vedação"] },
  },
  {
    keywords: ["pintura", "pintar"],
    suggestion: { category: "Casa", type: "renovacao", intervalValue: 5, intervalUnit: "anos", leadDays: 28, estimatedCost: null,
      checklist: ["Orçar com pintores", "Escolher cores", "Comprar material"] },
  },
  {
    keywords: ["aquecedor", "boiler", "caldeira", "aquecimento"],
    suggestion: { category: "Casa", type: "inspecao", intervalValue: 12, intervalUnit: "meses", leadDays: 21, estimatedCost: 120,
      checklist: ["Agendar instalador registrado (RGII)", "Revisar queimador e pressão", "Checar vazamentos", "Testar detector de CO"] },
  },
  {
    keywords: ["chamine", "lareira", "chimney"],
    suggestion: { category: "Casa", type: "limpeza", intervalValue: 12, intervalUnit: "meses", leadDays: 21, estimatedCost: 80,
      checklist: ["Agendar limpador de chaminé", "Verificar tiragem", "Checar detector de CO"] },
  },
  {
    keywords: ["eletrica", "quadro de luz", "disjuntor"],
    suggestion: { category: "Casa", type: "inspecao", intervalValue: 2, intervalUnit: "anos", leadDays: 14, estimatedCost: 150,
      checklist: ["Revisar quadro", "Testar disjuntores e DR", "Verificar aquecimento de fios"] },
  },
  {
    keywords: ["portao"],
    suggestion: { category: "Casa", type: "servico", intervalValue: 6, intervalUnit: "meses", leadDays: 14, estimatedCost: 120,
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
    category: null,
  };
}
