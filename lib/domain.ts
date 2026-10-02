export const MAINTENANCE_TYPES = ["servico", "limpeza", "renovacao", "inspecao", "outro"] as const;
export type MaintenanceType = (typeof MAINTENANCE_TYPES)[number];

export const INTERVAL_UNITS = ["dias", "meses", "anos"] as const;
export type IntervalUnit = (typeof INTERVAL_UNITS)[number];

export const TYPE_LABELS: Record<MaintenanceType, string> = {
  servico: "Serviço",
  limpeza: "Limpeza",
  renovacao: "Renovação",
  inspecao: "Inspeção",
  outro: "Outro",
};

// Google Calendar caps reminders at 4 weeks (40320 minutes).
export const MAX_LEAD_DAYS = 28;
