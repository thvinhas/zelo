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
export function whatsappLink(phone: string): string {
  const raw = phone.trim();
  let digits = raw.replace(/\D/g, "");
  if (raw.startsWith("+")) return `https://wa.me/${digits}`;
  if (digits.startsWith("00")) return `https://wa.me/${digits.slice(2)}`;
  if (digits.startsWith("0")) digits = digits.slice(1);
  return `https://wa.me/${digits.startsWith("353") ? digits : `353${digits}`}`;
}
