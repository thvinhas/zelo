import { describe, expect, it, vi } from "vitest";
import { suggest } from "./index";

const aiAnswer = {
  name: "Limpeza do ar condicionado",
  type: "limpeza",
  intervalValue: 6,
  intervalUnit: "meses",
  leadDays: 14,
  checklist: ["Limpar filtros"],
  estimatedCost: 250,
};

describe("suggest", () => {
  it("uses the AI answer when valid", async () => {
    const r = await suggest("ar condicionado", vi.fn().mockResolvedValue(aiAnswer));
    expect(r).toEqual({ suggestion: { ...aiAnswer, category: null }, source: "ia" });
  });

  it("keeps the category suggested by the AI", async () => {
    const r = await suggest("revisão do carro", vi.fn().mockResolvedValue({ ...aiAnswer, category: " Carro " }));
    expect(r.suggestion.category).toBe("Carro");
  });

  it("clamps leadDays from the AI to 28", async () => {
    const r = await suggest("extintor", vi.fn().mockResolvedValue({ ...aiAnswer, leadDays: 45 }));
    expect(r.source).toBe("ia");
    expect(r.suggestion.leadDays).toBe(28);
  });

  it("falls back to the catalog when the AI throws", async () => {
    const r = await suggest("ar condicionado da sala", vi.fn().mockRejectedValue(new Error("quota")));
    expect(r.source).toBe("catalogo");
    expect(r.suggestion.type).toBe("limpeza");
  });

  it("falls back to the catalog when the AI answer is invalid", async () => {
    const r = await suggest("extintor da cozinha", vi.fn().mockResolvedValue({ foo: 1 }));
    expect(r.source).toBe("catalogo");
  });

  it("returns an empty suggestion without AI and without a catalog match", async () => {
    const r = await suggest("piscina", null);
    expect(r.source).toBe("vazio");
    expect(r.suggestion.name).toBe("Piscina");
  });
});
