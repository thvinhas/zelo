import type { IntervalUnit } from "./domain";

const DAY_MS = 86_400_000;

function parse(iso: string): [number, number, number] {
  const [y, m, d] = iso.split("-").map(Number);
  return [y, m, d];
}

function toISO(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addInterval(dateISO: string, value: number, unit: IntervalUnit): string {
  const [y, m, d] = parse(dateISO);
  if (unit === "dias") return toISO(new Date(Date.UTC(y, m - 1, d + value)));

  const months = unit === "meses" ? value : value * 12;
  const target = new Date(Date.UTC(y, m - 1 + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d, lastDay));
  return toISO(target);
}

export function daysBetween(fromISO: string, toISO_: string): number {
  const [y1, m1, d1] = parse(fromISO);
  const [y2, m2, d2] = parse(toISO_);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / DAY_MS);
}

export function todayISO(timeZone: string, now: Date = new Date()): string {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function computeNextDue(input: {
  lastDoneAt: string | null;
  intervalValue: number;
  intervalUnit: IntervalUnit;
  leadDays: number;
  today: string;
}): string {
  if (input.lastDoneAt) return addInterval(input.lastDoneAt, input.intervalValue, input.intervalUnit);
  return addInterval(input.today, input.leadDays, "dias");
}

export function groupByDue<T extends { nextDueAt: string }>(
  items: T[],
  today: string,
): { atrasadas: T[]; proximos: T[]; depois: T[] } {
  const sorted = [...items].sort((a, b) => a.nextDueAt.localeCompare(b.nextDueAt));
  const atrasadas: T[] = [];
  const proximos: T[] = [];
  const depois: T[] = [];
  for (const item of sorted) {
    const days = daysBetween(today, item.nextDueAt);
    if (days < 0) atrasadas.push(item);
    else if (days <= 30) proximos.push(item);
    else depois.push(item);
  }
  return { atrasadas, proximos, depois };
}
