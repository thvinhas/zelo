import type { IntervalUnit } from "./domain";

export function formatDateBR(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

export function formatBRL(v: string | number | null | undefined): string {
  if (v == null || v === "") return "—";
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number(v));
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

export function whatsappLink(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits.length <= 11 ? `55${digits}` : digits}`;
}
