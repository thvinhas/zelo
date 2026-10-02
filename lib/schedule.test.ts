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
