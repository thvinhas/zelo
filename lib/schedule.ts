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

export const SCHEDULE_MODES = ["apos_feito", "data_fixa"] as const;
export type ScheduleMode = (typeof SCHEDULE_MODES)[number];

/** 0 = Sunday … 6 = Saturday */
export function weekday(dateISO: string): number {
  const [y, m, d] = parse(dateISO);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export const WEEKEND_DAYS = ["qualquer", "sabado", "domingo"] as const;
export type WeekendDay = (typeof WEEKEND_DAYS)[number];

/**
 * - qualquer: Saturday and Sunday stay; Monday–Friday move to the following Saturday.
 * - sabado / domingo: moves to that day (the same day if it already is).
 */
export function toWeekend(dateISO: string, pref: WeekendDay = "qualquer"): string {
  const wd = weekday(dateISO);
  if (pref === "domingo") return addInterval(dateISO, (7 - wd) % 7, "dias");
  if (pref === "sabado") return addInterval(dateISO, (6 - wd + 7) % 7, "dias");
  if (wd === 0 || wd === 6) return dateISO;
  return addInterval(dateISO, 6 - wd, "dias");
}

/**
 * First occurrence of a fixed-date rule strictly after `after`.
 * Occurrences are always computed from the anchor (anchor + k·interval), so a 31st or a
 * 29 Feb comes back in the months/years that have it instead of drifting.
 */
export function nextFixedOccurrence(anchorISO: string, value: number, unit: IntervalUnit, after: string): string {
  if (anchorISO > after) {
    // Walk backwards so an anchor far in the future still yields the first occurrence after `after`.
    let k = 0;
    while (k > -10_000 && addInterval(anchorISO, (k - 1) * value, unit) > after) k--;
    return addInterval(anchorISO, k * value, unit);
  }
  let k = 1;
  let candidate = addInterval(anchorISO, value, unit);
  while (candidate <= after && k < 100_000) {
    k++;
    candidate = addInterval(anchorISO, k * value, unit);
  }
  return candidate;
}

export type ScheduleRule = {
  scheduleMode: ScheduleMode;
  anchorDate: string | null;
  weekendOnly: boolean;
  weekendDay: WeekendDay;
  intervalValue: number;
  intervalUnit: IntervalUnit;
  leadDays: number;
};

/** Latest occurrence of a fixed-date rule on or before `date`. */
export function fixedOccurrenceOnOrBefore(anchorISO: string, value: number, unit: IntervalUnit, date: string): string {
  const next = nextFixedOccurrence(anchorISO, value, unit, date);
  let k = 0;
  // Step back one interval from `next`, recomputed from the anchor to avoid clamping drift.
  while (k > -100_000 && addInterval(anchorISO, (k - 1) * value, unit) >= next) k--;
  let prev = addInterval(anchorISO, (k - 1) * value, unit);
  while (addInterval(anchorISO, k * value, unit) < next) {
    prev = addInterval(anchorISO, k * value, unit);
    k++;
  }
  return prev;
}

/**
 * Next due date for a maintenance.
 * - apos_feito: last done + interval (never done: today + lead days).
 * - data_fixa: always on the anchor's dates (anchor + k·interval). The next one after the last time it
 *   was done, or from today on. When marking done, `previousDue` makes the occurrence that was due count
 *   as handled even if it was done early.
 * - weekendOnly: a weekday result moves to the following Saturday.
 */
export function planNextDue(
  rule: ScheduleRule,
  ctx: { lastDoneAt: string | null; today: string; previousDue?: string | null },
): string {
  let due: string;
  if (rule.scheduleMode === "data_fixa" && rule.anchorDate) {
    const { anchorDate, intervalValue: v, intervalUnit: u } = rule;
    let after = addInterval(ctx.today, -1, "dias");
    if (ctx.lastDoneAt && ctx.lastDoneAt > after) after = ctx.lastDoneAt;
    // The date the user typed is the next due date: nothing before it counts.
    const dayBeforeAnchor = addInterval(anchorDate, -1, "dias");
    if (dayBeforeAnchor > after) after = dayBeforeAnchor;
    if (ctx.previousDue) {
      const handled = fixedOccurrenceOnOrBefore(anchorDate, v, u, ctx.previousDue);
      if (handled > after) after = handled;
    }
    due = nextFixedOccurrence(anchorDate, v, u, after);
  } else {
    due = computeNextDue({ ...rule, lastDoneAt: ctx.lastDoneAt, today: ctx.today });
  }
  return rule.weekendOnly ? toWeekend(due, rule.weekendDay) : due;
}

export const POSTPONE_OPTIONS = {
  "3d": { value: 3, unit: "dias", label: "3 dias" },
  "1s": { value: 7, unit: "dias", label: "1 semana" },
  "2s": { value: 14, unit: "dias", label: "2 semanas" },
  "1m": { value: 1, unit: "meses", label: "1 mês" },
} as const satisfies Record<string, { value: number; unit: IntervalUnit; label: string }>;
export type PostponeOption = keyof typeof POSTPONE_OPTIONS;

/** Pushes the due date forward without marking it done; keeps the weekend rule. */
export function postponeDue(
  m: { nextDueAt: string; weekendOnly: boolean; weekendDay: WeekendDay },
  option: PostponeOption,
): string {
  const { value, unit } = POSTPONE_OPTIONS[option];
  const moved = addInterval(m.nextDueAt, value, unit);
  return m.weekendOnly ? toWeekend(moved, m.weekendDay) : moved;
}
