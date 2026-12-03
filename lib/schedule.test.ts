import { describe, expect, it } from "vitest";
import { addInterval, computeNextDue, daysBetween, groupByDue, todayISO } from "./schedule";

describe("addInterval", () => {
  it("adds days across a month boundary", () => {
    expect(addInterval("2026-01-30", 3, "dias")).toBe("2026-02-02");
  });
  it("adds months", () => {
    expect(addInterval("2026-03-15", 6, "meses")).toBe("2026-09-15");
  });
  it("crosses the year", () => {
    expect(addInterval("2026-11-10", 3, "meses")).toBe("2027-02-10");
  });
  it("clamps to the last day of a shorter month", () => {
    expect(addInterval("2026-01-31", 1, "meses")).toBe("2026-02-28");
  });
  it("clamps in a leap year", () => {
    expect(addInterval("2028-01-31", 1, "meses")).toBe("2028-02-29");
  });
  it("adds years from Feb 29", () => {
    expect(addInterval("2028-02-29", 1, "anos")).toBe("2029-02-28");
  });
});

describe("daysBetween", () => {
  it("counts forward", () => {
    expect(daysBetween("2026-10-02", "2026-10-05")).toBe(3);
  });
  it("counts backward as negative", () => {
    expect(daysBetween("2026-10-02", "2026-09-30")).toBe(-2);
  });
});

describe("todayISO", () => {
  it("uses the given timezone", () => {
    // 02:00 UTC on Oct 3 is still Oct 2 in São Paulo (UTC-3)
    expect(todayISO("America/Sao_Paulo", new Date("2026-10-03T02:00:00Z"))).toBe("2026-10-02");
  });
});

describe("computeNextDue", () => {
  it("adds the interval to the last done date", () => {
    expect(
      computeNextDue({ lastDoneAt: "2026-04-10", intervalValue: 6, intervalUnit: "meses", leadDays: 14, today: "2026-10-02" }),
    ).toBe("2026-10-10");
  });
  it("uses today + leadDays when never done", () => {
    expect(
      computeNextDue({ lastDoneAt: null, intervalValue: 6, intervalUnit: "meses", leadDays: 14, today: "2026-10-02" }),
    ).toBe("2026-10-16");
  });
});

describe("groupByDue", () => {
  it("splits into overdue, next 30 days and later, sorted ascending", () => {
    const items = [
      { id: "later", nextDueAt: "2026-12-01" },
      { id: "soon", nextDueAt: "2026-10-20" },
      { id: "late", nextDueAt: "2026-09-01" },
      { id: "today", nextDueAt: "2026-10-02" },
      { id: "edge30", nextDueAt: "2026-11-01" },
    ];
    const g = groupByDue(items, "2026-10-02");
    expect(g.atrasadas.map((i) => i.id)).toEqual(["late"]);
    expect(g.proximos.map((i) => i.id)).toEqual(["today", "soon", "edge30"]);
    expect(g.depois.map((i) => i.id)).toEqual(["later"]);
  });
});

import { fixedOccurrenceOnOrBefore, nextFixedOccurrence, planNextDue, toWeekend, weekday, type ScheduleRule } from "./schedule";

describe("toWeekend", () => {
  it("keeps Saturday and Sunday", () => {
    expect(toWeekend("2026-12-05")).toBe("2026-12-05"); // Sat
    expect(toWeekend("2026-12-06")).toBe("2026-12-06"); // Sun
  });
  it("moves a weekday to the following Saturday", () => {
    expect(weekday("2026-12-02")).toBe(3); // Wed
    expect(toWeekend("2026-12-02")).toBe("2026-12-05");
    expect(toWeekend("2026-12-07")).toBe("2026-12-12"); // Mon
    expect(toWeekend("2026-12-31")).toBe("2027-01-02"); // Thu across the year
  });
});

describe("toWeekend with a preferred day", () => {
  it("Saturday only: Sunday goes to the next Saturday", () => {
    expect(toWeekend("2026-12-06", "sabado")).toBe("2026-12-12");
    expect(toWeekend("2026-12-02", "sabado")).toBe("2026-12-05");
    expect(toWeekend("2026-12-05", "sabado")).toBe("2026-12-05");
  });
  it("Sunday only", () => {
    expect(toWeekend("2026-12-02", "domingo")).toBe("2026-12-06");
    expect(toWeekend("2026-12-05", "domingo")).toBe("2026-12-06");
    expect(toWeekend("2026-12-06", "domingo")).toBe("2026-12-06");
  });
});

describe("nextFixedOccurrence", () => {
  it("yearly: same day every year", () => {
    expect(nextFixedOccurrence("2027-03-15", 1, "anos", "2026-12-03")).toBe("2027-03-15");
    expect(nextFixedOccurrence("2025-03-15", 1, "anos", "2026-12-03")).toBe("2027-03-15");
    expect(nextFixedOccurrence("2027-03-15", 1, "anos", "2027-03-15")).toBe("2028-03-15");
  });
  it("a far-future anchor still gives the first occurrence after the date", () => {
    expect(nextFixedOccurrence("2030-01-10", 1, "meses", "2026-12-03")).toBe("2026-12-10");
  });
  it("monthly on the 31st does not drift after short months", () => {
    expect(nextFixedOccurrence("2027-01-31", 1, "meses", "2027-02-01")).toBe("2027-02-28");
    expect(nextFixedOccurrence("2027-01-31", 1, "meses", "2027-02-28")).toBe("2027-03-31");
  });
  it("finds the occurrence on or before a date", () => {
    expect(fixedOccurrenceOnOrBefore("2027-03-15", 1, "anos", "2027-03-18")).toBe("2027-03-15");
    expect(fixedOccurrenceOnOrBefore("2027-03-15", 1, "anos", "2027-03-15")).toBe("2027-03-15");
    expect(fixedOccurrenceOnOrBefore("2027-01-31", 1, "meses", "2027-03-05")).toBe("2027-02-28");
  });
});

describe("planNextDue", () => {
  const monthly: ScheduleRule = { scheduleMode: "apos_feito", anchorDate: null, weekendOnly: false, weekendDay: "qualquer", intervalValue: 1, intervalUnit: "meses", leadDays: 7 };
  const fixed: ScheduleRule = { scheduleMode: "data_fixa", anchorDate: "2027-03-15", weekendOnly: false, weekendDay: "qualquer", intervalValue: 1, intervalUnit: "anos", leadDays: 28 };

  it("after-done mode is unchanged", () => {
    expect(planNextDue(monthly, { lastDoneAt: "2026-12-02", today: "2026-12-03" })).toBe("2027-01-02");
  });
  it("robot vacuum: monthly, weekend only (Wed → Sat)", () => {
    // 2027-01-06 is a Wednesday
    expect(planNextDue({ ...monthly, weekendOnly: true }, { lastDoneAt: "2026-12-06", today: "2026-12-06" })).toBe("2027-01-09");
  });
  it("robot vacuum on Sundays", () => {
    expect(planNextDue({ ...monthly, weekendOnly: true, weekendDay: "domingo" }, { lastDoneAt: "2026-12-06", today: "2026-12-06" })).toBe("2027-01-10");
  });
  it("fixed date: from today on when created", () => {
    expect(planNextDue(fixed, { lastDoneAt: null, today: "2026-12-03" })).toBe("2027-03-15");
    expect(planNextDue(fixed, { lastDoneAt: null, today: "2027-03-15" })).toBe("2027-03-15");
  });
  it("fixed date: a future anchor is the next due date, even if done recently", () => {
    expect(planNextDue({ ...fixed, anchorDate: "2027-12-10" }, { lastDoneAt: "2026-12-03", today: "2026-12-03" })).toBe("2027-12-10");
  });
  it("fixed date: a past anchor (original contract date) gives the next occurrence from today", () => {
    expect(planNextDue({ ...fixed, anchorDate: "2024-03-15" }, { lastDoneAt: null, today: "2026-12-03" })).toBe("2027-03-15");
  });
  it("fixed date: done early still moves to next year", () => {
    expect(planNextDue(fixed, { lastDoneAt: "2027-03-01", today: "2027-03-01", previousDue: "2027-03-15" })).toBe("2028-03-15");
  });
  it("fixed date: done late keeps the same day next year", () => {
    expect(planNextDue(fixed, { lastDoneAt: "2027-04-02", today: "2027-04-02", previousDue: "2027-03-15" })).toBe("2028-03-15");
  });
  it("fixed date + weekend: marking done after the shifted date goes to next year", () => {
    const r = { ...fixed, anchorDate: "2027-03-17", weekendOnly: true }; // Wed → Sat 20th
    const due = planNextDue(r, { lastDoneAt: null, today: "2027-01-01" });
    expect(due).toBe("2027-03-20");
    expect(planNextDue(r, { lastDoneAt: "2027-03-20", today: "2027-03-20", previousDue: due })).toBe("2028-03-18"); // 17/03/2028 is Fri → Sat 18
  });
});

import { postponeDue } from "./schedule";

describe("postponeDue", () => {
  it("adds the chosen time", () => {
    expect(postponeDue({ nextDueAt: "2026-12-10", weekendOnly: false, weekendDay: "qualquer" }, "1s")).toBe("2026-12-17");
    expect(postponeDue({ nextDueAt: "2027-01-31", weekendOnly: false, weekendDay: "qualquer" }, "1m")).toBe("2027-02-28");
  });
  it("keeps the weekend rule", () => {
    // Sat 09/01 + 3 days = Tue 12/01 → Sun 17/01 when Sundays only
    expect(postponeDue({ nextDueAt: "2027-01-09", weekendOnly: true, weekendDay: "domingo" }, "3d")).toBe("2027-01-17");
  });
});
