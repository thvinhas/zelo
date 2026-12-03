import { describe, expect, it } from "vitest";
import { formatMoney, formatDateBR, intervalLabel, relativeDays, whatsappLink } from "./format";

describe("format", () => {
  it("formats dates as dd/mm/yyyy", () => expect(formatDateBR("2026-10-02")).toBe("02/10/2026"));
  it("formats EUR", () => expect(formatMoney("1250.5")).toMatch(/€\s?1\.250,50/));
  it("shows a dash for missing money", () => expect(formatMoney(null)).toBe("—"));
  it("describes relative days", () => {
    expect(relativeDays(0)).toBe("hoje");
    expect(relativeDays(1)).toBe("amanhã");
    expect(relativeDays(5)).toBe("em 5 dias");
    expect(relativeDays(-1)).toBe("ontem");
    expect(relativeDays(-3)).toBe("há 3 dias");
  });
  it("describes intervals", () => {
    expect(intervalLabel(1, "meses")).toBe("todo mês");
    expect(intervalLabel(6, "meses")).toBe("a cada 6 meses");
  });
  it("builds WhatsApp links with country code", () => {
    expect(whatsappLink("087 123 4567")).toBe("https://wa.me/353871234567");
    expect(whatsappLink("+353 87 123 4567")).toBe("https://wa.me/353871234567");
    expect(whatsappLink("00353 87 123 4567")).toBe("https://wa.me/353871234567");
    expect(whatsappLink("+55 71 99999-0000")).toBe("https://wa.me/5571999990000");
  });
});
