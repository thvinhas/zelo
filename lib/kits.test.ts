import { describe, expect, it } from "vitest";
import { getKit, KITS, kitFirstDue, planKit } from "./kits";
import { suggestionSchema } from "./suggest/schema";

describe("kits", () => {
  it("every item is a valid maintenance (same limits as the form)", () => {
    for (const kit of KITS)
      for (const i of kit.items) {
        const r = suggestionSchema.safeParse({ ...i, category: kit.defaultCategory });
        expect(r.success, `${kit.slug}/${i.key}`).toBe(true);
      }
  });
  it("keys are unique within a kit", () => {
    for (const kit of KITS) expect(new Set(kit.items.map((i) => i.key)).size).toBe(kit.items.length);
  });
  it("fixed-date items need a date", () => {
    const carro = getKit("carro")!;
    expect(planKit(carro, [{ key: "seguro", date: null }])).toEqual({ ok: false, error: "Informe quando vence: Seguro do carro" });
    const r = planKit(carro, [
      { key: "seguro", date: "2027-03-15" },
      { key: "revisao", date: null },
    ]);
    expect(r.ok && r.items.map((i) => [i.key, i.anchorDate, i.lastDoneAt])).toEqual([
      ["seguro", "2027-03-15", null],
      ["revisao", null, null],
    ]);
  });
  it("needs at least one item and ignores unknown keys", () => {
    expect(planKit(getKit("casa")!, [{ key: "nope", date: null }]).ok).toBe(false);
  });
  it("notes fit the form limit", () => {
    for (const kit of KITS) for (const i of kit.items) expect((i.notes ?? "").length, i.key).toBeLessThanOrEqual(500);
  });
  it("never-done items with firstDueDays are spread from today, on a weekend", () => {
    const k = getKit("eletrodomesticos")!;
    const r = planKit(k, [{ key: "louca-filtro", date: null }, { key: "cafe-semanal", date: "2026-12-01" }]);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    // Thu 2026-12-03 + 5 days = Tue 12-08 → Saturday 12-12
    expect(kitFirstDue(r.items[0], "2026-12-03")).toBe("2026-12-12");
    // A last-done date wins: normal rule
    expect(kitFirstDue(r.items[1], "2026-12-03")).toBeNull();
  });
});
