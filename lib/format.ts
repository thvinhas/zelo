import type { IntervalUnit } from "./domain";

export function formatDateBR(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

export function formatMoney(v: string | number | null | undefined): string {
  if (v == null || v === "") return "—";
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "EUR" }).format(Number(v));
}

export function relativeDays(n: number): string {
  if (n === 0) return "hoje";
  if (n === 1) return "amanhã";
  if (n === -1) return "ontem";
  return n > 0 ? `em ${n} dias` : `há ${-n} dias`;
}

const SINGULAR: Record<IntervalUnit, string> = { dias: "todo dia", meses: "todo mês", anos: "todo ano" };

export function intervalLabel(value: number, unit: IntervalUnit): string {
  return value === 1 ? SINGULAR[unit] : `a cada ${value} ${unit}`;
}

// Irish numbers by default: "087 123 4567" → 353871234567. Numbers with "+" or "00" keep their country code.
const WEEKDAY_PT = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

/** e.g. "a cada 6 meses", "todo ano no dia 15/03", "todo mês no dia 10 · só fim de semana" */
export function scheduleLabel(m: {
  intervalValue: number;
  intervalUnit: IntervalUnit;
  scheduleMode: "apos_feito" | "data_fixa";
  anchorDate: string | null;
  weekendOnly: boolean;
  weekendDay?: "qualquer" | "sabado" | "domingo";
}): string {
  let base = intervalLabel(m.intervalValue, m.intervalUnit);
  if (m.scheduleMode === "data_fixa" && m.anchorDate) {
    const [, mm, dd] = m.anchorDate.split("-");
    if (m.intervalUnit === "anos") base += ` no dia ${dd}/${mm}`;
    else if (m.intervalUnit === "meses") base += ` no dia ${Number(dd)}`;
    else base += ` a partir de ${formatDateBR(m.anchorDate)}`;
  } else {
    base += " depois da última vez";
  }
  if (!m.weekendOnly) return base;
  const day = m.weekendDay === "sabado" ? "sempre sábado" : m.weekendDay === "domingo" ? "sempre domingo" : "só fim de semana";
  return `${base} · ${day}`;
}

export function weekdayLabel(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return WEEKDAY_PT[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}

export function whatsappLink(phone: string): string {
  const raw = phone.trim();
  let digits = raw.replace(/\D/g, "");
  if (raw.startsWith("+")) return `https://wa.me/${digits}`;
  if (digits.startsWith("00")) return `https://wa.me/${digits.slice(2)}`;
  if (digits.startsWith("0")) digits = digits.slice(1);
  return `https://wa.me/${digits.startsWith("353") ? digits : `353${digits}`}`;
}
