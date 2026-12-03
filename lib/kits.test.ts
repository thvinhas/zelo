import { describe, expect, it } from "vitest";
import { getKit, KITS, planKit } from "./kits";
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
});
