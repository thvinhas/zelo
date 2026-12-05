import type { IntervalUnit, MaintenanceType } from "./domain";
import { addInterval, toWeekend, type ScheduleMode, type WeekendDay } from "./schedule";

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
  /** Saved as the maintenance's notes (what to buy, warnings). */
  notes?: string;
  /**
   * When no last-done date is given, the first due date is this many days from today
   * (instead of everything landing on the same day). Spreads a big kit over a few weeks.
   */
  firstDueDays?: number;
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
  {
    slug: "eletrodomesticos",
    title: "Eletrodomésticos",
    emoji: "🧺",
    description: "Lava-roupa, secadora, forno, cooktop, lava-louça, cafeteira e Instant Pot.",
    defaultCategory: "Eletrodomésticos",
    items: [
      {
        key: "produtos",
        name: "Repor produtos de limpeza das máquinas",
        type: "renovacao",
        intervalValue: 3,
        intervalUnit: "meses",
        leadDays: 7,
        checklist: [
          "Limpador de máquina de lavar (tablete ou pó)",
          "Sal de lava-louça",
          "Abrilhantador (rinse aid) de lava-louça",
          "Descalcificante de lava-louça",
          "Pastilhas de limpeza da cafeteira",
          "Descalcificante da cafeteira Ninja",
          "Limpador de vitrocerâmica e raspador do cooktop",
          "Pastilha ou pó de lava-louça",
        ],
        estimatedCost: 45,
        scheduleMode: "apos_feito",
        weekendOnly: true,
        suggested: true,
        firstDueDays: 1,
        notes: "Confira o que ainda tem em casa antes de comprar. Dá pra achar quase tudo no Tesco, Dunnes ou Amazon.",
        hint: "Compra de tudo que as outras limpezas usam.",
      },
      {
        key: "lavar-tambor",
        name: "Lava-roupa: limpar o tambor (Drum Clean)",
        type: "limpeza",
        intervalValue: 1,
        intervalUnit: "meses",
        leadDays: 3,
        checklist: [
          "Máquina vazia, sem roupa",
          "Botar o limpador de máquina no tambor ou na gaveta",
          "Girar até Drum Clean e apertar Start",
          "Passar pano na borracha da porta (tirar cabelo e fiapo das dobras)",
          "Deixar porta e gaveta entreabertas pra secar",
        ],
        estimatedCost: null,
        scheduleMode: "apos_feito",
        weekendOnly: true,
        suggested: true,
        firstDueDays: 2,
        notes: "Precisa de limpador de máquina de lavar. Se acender o aviso de Drum Clean no visor antes, pode adiantar.",
      },
      {
        key: "lavar-filtro",
        name: "Lava-roupa: gaveta de sabão e filtro da bomba",
        type: "limpeza",
        intervalValue: 3,
        intervalUnit: "meses",
        leadDays: 7,
        checklist: [
          "Tirar a gaveta de sabão e lavar na pia",
          "Limpar o encaixe da gaveta com escovinha",
          "Abrir a tampinha embaixo, na frente (com toalha e bacia rasa no chão)",
          "Escoar a água pela mangueirinha e desenroscar o filtro",
          "Tirar moeda, grampo e fiapo; lavar e enroscar de volta bem firme",
        ],
        estimatedCost: null,
        scheduleMode: "apos_feito",
        weekendOnly: true,
        suggested: true,
        firstDueDays: 20,
        notes: "Faça com a máquina fria (sem lavagem quente recente): sai água do filtro.",
      },
      {
        key: "secar-filtro",
        name: "Secadora: lavar o filtro de baixo",
        type: "limpeza",
        intervalValue: 1,
        intervalUnit: "meses",
        leadDays: 3,
        checklist: [
          "Abrir a tampa embaixo da porta",
          "Tirar o filtro de espuma e lavar em água corrente",
          "Espremer e deixar secar antes de recolocar",
          "Passar pano na entrada do trocador de calor (sem força nas aletas)",
        ],
        estimatedCost: null,
        scheduleMode: "apos_feito",
        weekendOnly: true,
        suggested: true,
        firstDueDays: 8,
        notes: "Toda vez que usar (não precisa de lembrete): limpar o filtro de fiapos da porta e esvaziar a gaveta de água. Se o aviso de filtro acender no Status, adiante esta.",
      },
      {
        key: "secar-sensores",
        name: "Secadora: limpar sensores e gaveta de água",
        type: "limpeza",
        intervalValue: 6,
        intervalUnit: "meses",
        leadDays: 7,
        checklist: [
          "Limpar as duas plaquinhas de metal dentro do tambor (sensores) com pano e um pouco de vinagre",
          "Lavar a gaveta de água por dentro",
          "Passar pano na borracha da porta",
        ],
        estimatedCost: null,
        scheduleMode: "apos_feito",
        weekendOnly: true,
        suggested: true,
        firstDueDays: 45,
        notes: "Sensor sujo faz a roupa sair úmida ou secar demais.",
      },
      {
        key: "forno-rapida",
        name: "Forno: limpeza rápida e grades",
        type: "limpeza",
        intervalValue: 1,
        intervalUnit: "meses",
        leadDays: 3,
        checklist: [
          "Tirar grades e assadeiras e deixar de molho com detergente",
          "0,4 L de água com uma gota de detergente no fundo do forno",
          "Só calor de baixo, 80 °C, por 4 minutos",
          "Esperar esfriar e passar pano",
          "Esvaziar e secar a tigela de vapor",
          "Limpar o vidro da porta",
        ],
        estimatedCost: null,
        scheduleMode: "apos_feito",
        weekendOnly: true,
        suggested: true,
        firstDueDays: 12,
      },
      {
        key: "forno-pirolise",
        name: "Forno: autolimpeza (pirólise)",
        type: "limpeza",
        intervalValue: 6,
        intervalUnit: "meses",
        leadDays: 7,
        checklist: [
          "Tirar todas as grades, assadeiras, tigela de vapor e trilhos",
          "Remover a sujeira grossa",
          "Botão esquerdo na pirólise; direito no nível 2 (ou 3 se estiver muito sujo)",
          "Janela aberta, criança longe, nada pendurado no puxador",
          "Depois de frio, passar pano úmido na cinza",
        ],
        estimatedCost: null,
        scheduleMode: "apos_feito",
        weekendOnly: true,
        suggested: true,
        firstDueDays: 60,
        notes: "Leva de 1h15 a 2h e a porta fica travada até esfriar. A frente esquenta muito.",
      },
      {
        key: "cooktop",
        name: "Cooktop: limpeza caprichada",
        type: "limpeza",
        intervalValue: 1,
        intervalUnit: "meses",
        leadDays: 3,
        checklist: [
          "Cooktop frio e desligado",
          "Raspar resíduo queimado com o raspador, lâmina deitada",
          "Limpador de vitrocerâmica com pano macio",
          "Tirar o excesso e secar",
        ],
        estimatedCost: null,
        scheduleMode: "apos_feito",
        weekendOnly: true,
        suggested: true,
        firstDueDays: 15,
        notes: "Precisa de limpador de vitrocerâmica e raspador. Nada de esponja de aço ou lado verde da esponja: risca o vidro.",
      },
      {
        key: "louca-filtro",
        name: "Lava-louça: lavar filtro e braços",
        type: "limpeza",
        intervalValue: 1,
        intervalUnit: "meses",
        leadDays: 3,
        checklist: [
          "Tirar o cesto de baixo",
          "Girar e puxar o filtro do fundo; lavar com escovinha na pia",
          "Conferir se os furinhos dos braços giratórios não estão entupidos",
          "Passar pano na borracha da porta",
          "Recolocar o filtro bem travado",
        ],
        estimatedCost: null,
        scheduleMode: "apos_feito",
        weekendOnly: true,
        suggested: true,
        firstDueDays: 5,
      },
      {
        key: "louca-sal",
        name: "Lava-louça: sal e abrilhantador",
        type: "renovacao",
        intervalValue: 1,
        intervalUnit: "meses",
        leadDays: 3,
        checklist: [
          "Completar o sal no reservatório do fundo",
          "Completar o abrilhantador no compartimento da porta",
          "Limpar o sal que derramar",
        ],
        estimatedCost: 5,
        scheduleMode: "apos_feito",
        weekendOnly: true,
        suggested: true,
        firstDueDays: 3,
        notes: "Água da Irlanda é dura: sem sal, o calcário estraga a máquina. Se as luzes do sal ou do abrilhantador acenderem antes, complete na hora.",
      },
      {
        key: "louca-descalcificar",
        name: "Lava-louça: descalcificar (Autolimpeza)",
        type: "limpeza",
        intervalValue: 3,
        intervalUnit: "meses",
        leadDays: 7,
        checklist: [
          "Máquina vazia",
          "Botar o produto descalcificante como diz a embalagem",
          "Rodar a Autolimpeza 65°",
          "Conferir no menu (segurar Meia carga 3 s) se a dureza da água está ajustada",
        ],
        estimatedCost: null,
        scheduleMode: "apos_feito",
        weekendOnly: true,
        suggested: true,
        firstDueDays: 9,
        notes: "Precisa de descalcificante de lava-louça. Se aparecer \"dES\" no visor, faça logo: ignorando, a máquina pode travar e só aceitar a autolimpeza.",
      },
      {
        key: "cafe-semanal",
        name: "Cafeteira: lavagem da semana",
        type: "limpeza",
        intervalValue: 7,
        intervalUnit: "dias",
        leadDays: 1,
        checklist: [
          "Lavar porta-filtro, cestos e funil com água morna e detergente",
          "Lavar a jarrinha de leite",
          "Esvaziar e lavar as bandejas",
          "Trocar a água do reservatório",
          "Passar pano úmido no bico de vapor",
        ],
        estimatedCost: null,
        scheduleMode: "apos_feito",
        weekendOnly: true,
        suggested: true,
        firstDueDays: 1,
      },
      {
        key: "cafe-clean",
        name: "Cafeteira: ciclo CLEAN e moedor",
        type: "limpeza",
        intervalValue: 1,
        intervalUnit: "meses",
        leadDays: 3,
        checklist: [
          "Esvaziar a bandeja e encher o reservatório até o max",
          "Cesto duplo + disco de limpeza com 1 pastilha no meio",
          "Encaixar o porta-filtro, apertar CLEAN e depois o botão do meio (uns 6 min)",
          "Lavar porta-filtro e bandeja depois",
          "Escovar a saída do moedor com a escovinha",
        ],
        estimatedCost: null,
        scheduleMode: "apos_feito",
        weekendOnly: true,
        suggested: true,
        firstDueDays: 14,
        notes: "Precisa de pastilhas de limpeza pra máquina de espresso. Se a luz do CLEAN acender antes, faça na hora.",
      },
      {
        key: "cafe-descale",
        name: "Cafeteira: descalcificar",
        type: "limpeza",
        intervalValue: 3,
        intervalUnit: "meses",
        leadDays: 7,
        checklist: [
          "Esvaziar a bandeja e tirar o filtro de água do reservatório",
          "Dissolver o descalcificante em 1,1 L de água e pôr no reservatório",
          "Cesto duplo no porta-filtro, jarra com o bico dentro, copo de 533 ml ou mais embaixo",
          "Apertar DESCALE e o botão do meio (uns 90 min)",
          "Lavar tudo, encher com água limpa, fazer um Classic M+ e dar PURGE",
          "Trocar o filtro de água, se for a hora",
        ],
        estimatedCost: 10,
        scheduleMode: "apos_feito",
        weekendOnly: true,
        suggested: true,
        firstDueDays: 40,
        notes: "Precisa do descalcificante da Ninja (ou compatível). Se a luz do DESCALE acender antes, faça na hora.",
      },
      {
        key: "instantpot",
        name: "Instant Pot: anel, válvulas e tampa",
        type: "limpeza",
        intervalValue: 1,
        intervalUnit: "meses",
        leadDays: 3,
        checklist: [
          "Tirar o anel de silicone e lavar (deixar de molho com vinagre se tiver cheiro)",
          "Tirar e lavar a válvula de vapor e a capinha anti-bloqueio por baixo da tampa",
          "Lavar a tampa e o copinho de condensação do lado",
          "Passar pano úmido na base, por dentro e por fora (sem molhar a parte elétrica)",
          "Recolocar o anel bem encaixado",
        ],
        estimatedCost: null,
        scheduleMode: "apos_feito",
        weekendOnly: true,
        suggested: true,
        firstDueDays: 19,
      },
      {
        key: "instantpot-anel",
        name: "Instant Pot: trocar o anel de silicone",
        type: "renovacao",
        intervalValue: 12,
        intervalUnit: "meses",
        leadDays: 14,
        checklist: ["Comprar anel do tamanho da panela (veja os litros no fundo)", "Trocar e descartar o velho"],
        estimatedCost: 12,
        scheduleMode: "apos_feito",
        weekendOnly: true,
        suggested: true,
        firstDueDays: 30,
        notes: "Troque antes se estiver rachado, deformado ou com cheiro forte. Dica: ter um anel pra doce e outro pra salgado.",
      },
    ],
  },
];

/** First due date of a kit item that was never done, spread by firstDueDays. Null = use the normal rule. */
export function kitFirstDue(item: KitPlanItem, today: string): string | null {
  if (item.scheduleMode !== "apos_feito" || item.lastDoneAt || item.firstDueDays == null) return null;
  const due = addInterval(today, item.firstDueDays, "dias");
  return item.weekendOnly ? toWeekend(due, item.weekendDay) : due;
}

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
