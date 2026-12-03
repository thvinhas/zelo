import { describe, expect, it } from "vitest";
import { emptySuggestion, matchCatalog, normalize } from "./catalog";

describe("normalize", () => {
  it("lowercases and strips accents", () => {
    expect(normalize("Caixa D'Água")).toBe("caixa d'agua");
  });
});

describe("matchCatalog", () => {
  it("matches ignoring accents and keeps the user's words as the name", () => {
    const s = matchCatalog("limpar caixa d'água do prédio");
    expect(s?.type).toBe("limpeza");
    expect(s?.name).toBe("Limpar caixa d'água do prédio");
  });
  it("matches the air conditioner template", () => {
    const s = matchCatalog("Ar condicionado da sala");
    expect(s).toMatchObject({ type: "limpeza", intervalValue: 6, intervalUnit: "meses" });
    expect(s?.checklist.length).toBeGreaterThan(0);
  });
  it("suggests a category", () => {
    expect(matchCatalog("revisão do carro")?.category).toBe("Carro");
    expect(matchCatalog("motor tax do Honda")?.category).toBe("Carro");
    expect(matchCatalog("boiler")?.category).toBe("Casa");
  });
  it("returns null with no match", () => {
    expect(matchCatalog("xyz qualquer")).toBeNull();
  });
});

describe("emptySuggestion", () => {
  it("uses safe defaults", () => {
    expect(emptySuggestion("piscina")).toEqual({
      name: "Piscina",
      type: "outro",
      intervalValue: 12,
      intervalUnit: "meses",
      leadDays: 7,
      checklist: [],
      estimatedCost: null,
      category: null,
    });
  });
});

describe("name cap", () => {
  it("limits long input to 120 chars", () => {
    expect(emptySuggestion("a".repeat(300)).name).toHaveLength(120);
  });
});
