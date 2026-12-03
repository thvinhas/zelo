import type { IntervalUnit, MaintenanceType } from "./domain";
import type { ScheduleMode, WeekendDay } from "./schedule";

export type KitItem = {
  key: string;
  name: string;
  type: MaintenanceType;
  intervalValue: number;
  intervalUnit: IntervalUnit;
  leadDays: number;
  checklist: string[];
  estimatedCost: number | null;
  scheduleMode: ScheduleMode;
  weekendOnly?: boolean;
  weekendDay?: WeekendDay;
  /** Checked by default on the kit page. */
  suggested: boolean;
  /** Short help shown under the item (Irish specifics, when it applies). */
  hint?: string;
};

export type Kit = {
  slug: string;
  title: string;
  emoji: string;
  description: string;
  defaultCategory: string;
  items: KitItem[];
};

export const KITS: Kit[] = [
  {
    slug: "carro",
    title: "Carro",
    emoji: "🚗",
    description: "Revisão, NCT, motor tax, seguro e pneus.",
    defaultCategory: "Carro",
    items: [
      {
        key: "revisao",
        name: "Revisão do carro",
        type: "servico",
        intervalValue: 12,
        intervalUnit: "meses",
        leadDays: 14,
        checklist: ["Troca de óleo e filtro", "Freios e pastilhas", "Fluidos", "Luzes", "Palhetas"],
        estimatedCost: 250,
        scheduleMode: "apos_feito",
        suggested: true,
        hint: "Ou a cada 15.000 km, o que vier primeiro.",
      },
      {
        key: "nct",
        name: "NCT",
        type: "inspecao",
        intervalValue: 2,
        intervalUnit: "anos",
        leadDays: 28,
        checklist: ["Agendar em ncts.ie", "Checar luzes, pneus e para-brisa", "Levar o certificado anterior"],
        estimatedCost: 55,
        scheduleMode: "data_fixa",
        suggested: true,
        hint: "A data está no certificado do NCT. Carros com mais de 10 anos fazem todo ano: ajuste a frequência depois.",
      },
      {
        key: "motor-tax",
        name: "Motor tax",
        type: "renovacao",
        intervalValue: 12,
        intervalUnit: "meses",
        leadDays: 14,
        checklist: ["Pegar o PIN no aviso de renovação", "Pagar em motortax.ie", "Colocar o disco no para-brisa"],
        estimatedCost: null,
        scheduleMode: "data_fixa",
        suggested: true,
        hint: "A data de vencimento está no disco do para-brisa.",
      },
      {
        key: "seguro",
        name: "Seguro do carro",
        type: "renovacao",
        intervalValue: 1,
        intervalUnit: "anos",
        leadDays: 28,
        checklist: ["Pedir cotações", "Comparar coberturas", "Renovar ou trocar de seguradora", "Trocar o disco do seguro"],
        estimatedCost: null,
        scheduleMode: "data_fixa",
        suggested: true,
      },
      {
        key: "pneus",
        name: "Pneus: calibragem e desgaste",
        type: "inspecao",
        intervalValue: 1,
        intervalUnit: "meses",
        leadDays: 3,
        checklist: ["Calibrar com o carro frio", "Ver o desgaste (mínimo 1,6 mm)", "Olhar o estepe"],
        estimatedCost: null,
        scheduleMode: "apos_feito",
        weekendOnly: true,
        suggested: true,
      },
      {
        key: "carteira",
        name: "Carteira de motorista (renovação)",
        type: "renovacao",
        intervalValue: 10,
        intervalUnit: "anos",
        leadDays: 28,
        checklist: ["Agendar no NDLS", "Levar documento e comprovante de endereço"],
        estimatedCost: 55,
        scheduleMode: "data_fixa",
        suggested: false,
        hint: "A validade está no cartão (campo 4b).",
      },
    ],
  },
  {
    slug: "casa",
    title: "Casa",
    emoji: "🏠",
    description: "Boiler, detectores, calhas, robô aspirador, seguro da casa.",
    defaultCategory: "Casa",
    items: [
      {
        key: "boiler",
        name: "Revisão do boiler",
        type: "inspecao",
        intervalValue: 12,
        intervalUnit: "meses",
        leadDays: 21,
        checklist: ["Agendar instalador registrado (RGII)", "Revisar queimador e pressão", "Testar detector de CO"],
        estimatedCost: 120,
        scheduleMode: "apos_feito",
        suggested: true,
        hint: "Melhor antes do inverno.",
      },
      {
        key: "detectores",
        name: "Testar detectores de fumaça e CO",
        type: "inspecao",
        intervalValue: 1,
        intervalUnit: "meses",
        leadDays: 3,
        checklist: ["Apertar o botão de teste de cada detector", "Trocar bateria se apitar fraco"],
        estimatedCost: null,
        scheduleMode: "apos_feito",
        weekendOnly: true,
        suggested: true,
      },
      {
        key: "robo",
        name: "Manutenção do robô aspirador",
        type: "limpeza",
        intervalValue: 1,
        intervalUnit: "meses",
        leadDays: 3,
        checklist: ["Limpar escovas e tirar cabelos", "Lavar ou trocar o filtro", "Limpar sensores e rodas", "Esvaziar a base"],
        estimatedCost: null,
        scheduleMode: "apos_feito",
        weekendOnly: true,
        suggested: true,
      },
      {
        key: "calhas",
        name: "Limpeza das calhas",
        type: "limpeza",
        intervalValue: 12,
        intervalUnit: "meses",
        leadDays: 14,
        checklist: ["Remover folhas", "Testar escoamento", "Ver vedação"],
        estimatedCost: 120,
        scheduleMode: "apos_feito",
        suggested: true,
        hint: "Bom fazer no fim do outono.",
      },
      {
        key: "seguro-casa",
        name: "Seguro da casa",
        type: "renovacao",
        intervalValue: 1,
        intervalUnit: "anos",
        leadDays: 28,
        checklist: ["Pedir cotações", "Conferir valor de reconstrução", "Renovar ou trocar de seguradora"],
        estimatedCost: null,
        scheduleMode: "data_fixa",
        suggested: true,
      },
      {
        key: "exaustor",
        name: "Filtro do exaustor da cozinha",
        type: "limpeza",
        intervalValue: 3,
        intervalUnit: "meses",
        leadDays: 3,
        checklist: ["Lavar ou trocar o filtro de gordura", "Trocar filtro de carvão (se tiver)"],
        estimatedCost: null,
        scheduleMode: "apos_feito",
        weekendOnly: true,
        suggested: false,
      },
      {
        key: "abrandador",
        name: "Sal do abrandador de água",
        type: "renovacao",
        intervalValue: 1,
        intervalUnit: "meses",
        leadDays: 3,
        checklist: ["Conferir o nível de sal", "Completar com sal em pastilhas"],
        estimatedCost: 10,
        scheduleMode: "apos_feito",
        weekendOnly: true,
        suggested: false,
      },
      {
        key: "chamine",
        name: "Limpeza da chaminé",
        type: "limpeza",
        intervalValue: 12,
        intervalUnit: "meses",
        leadDays: 21,
        checklist: ["Agendar limpador", "Checar detector de CO"],
        estimatedCost: 80,
        scheduleMode: "apos_feito",
        suggested: false,
        hint: "Só se usar lareira ou fogão a lenha.",
      },
    ],
  },
];

export function getKit(slug: string): Kit | undefined {
  return KITS.find((k) => k.slug === slug);
}

export type KitSelection = { key: string; date: string | null };

export type KitPlanItem = KitItem & { lastDoneAt: string | null; anchorDate: string | null };

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Turns the submitted kit form into the items to create.
 * Fixed-date items need their next due date; the others take an optional last-done date.
 */
export function planKit(kit: Kit, selections: KitSelection[]): { ok: true; items: KitPlanItem[] } | { ok: false; error: string } {
  const items: KitPlanItem[] = [];
  for (const sel of selections) {
    const item = kit.items.find((i) => i.key === sel.key);
    if (!item) continue;
    const date = sel.date && ISO.test(sel.date) ? sel.date : null;
    if (item.scheduleMode === "data_fixa") {
      if (!date) return { ok: false, error: `Informe quando vence: ${item.name}` };
      items.push({ ...item, anchorDate: date, lastDoneAt: null });
    } else {
      items.push({ ...item, anchorDate: null, lastDoneAt: date });
    }
  }
  if (!items.length) return { ok: false, error: "Escolha pelo menos uma manutenção" };
  return { ok: true, items };
}
