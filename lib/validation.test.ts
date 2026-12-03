import { describe, expect, it } from "vitest";
import { doneFormSchema, formDataToValues, maintenanceFormSchema, parseForm } from "./validation";

function fd(entries: Record<string, string>): FormData {
  const f = new FormData();
  for (const [k, v] of Object.entries(entries)) f.set(k, v);
  return f;
}

const valid = {
  name: "  Limpeza ar condicionado  ",
  type: "limpeza",
  intervalValue: "6",
  intervalUnit: "meses",
  leadDays: "14",
  checklist: "Limpar filtros\n\n  Verificar dreno ",
  providerName: "",
  providerPhone: "(11) 99999-0000",
  estimatedCost: "€ 1.250,50",
  notes: "",
  lastDoneAt: "",
};

describe("maintenanceFormSchema", () => {
  it("parses and normalizes a valid form", () => {
    const r = parseForm(maintenanceFormSchema, fd(valid));
    expect(r).toEqual({
      ok: true,
      data: {
        name: "Limpeza ar condicionado",
        category: null,
        type: "limpeza",
        intervalValue: 6,
        intervalUnit: "meses",
        leadDays: 14,
        checklist: ["Limpar filtros", "Verificar dreno"],
        providerName: null,
        providerPhone: "(11) 99999-0000",
        estimatedCost: "1250.50",
        notes: null,
        lastDoneAt: null,
        scheduleMode: "apos_feito",
        anchorDate: null,
        weekendOnly: false,
        weekendDay: "qualquer",
      },
    });
  });

  it("trims the category and caps its length", () => {
    const r = parseForm(maintenanceFormSchema, fd({ ...valid, category: "  Carro   do  Thiago " }));
    expect(r.ok && r.data.category).toBe("Carro do Thiago");
    expect(parseForm(maintenanceFormSchema, fd({ ...valid, category: "x".repeat(41) })).ok).toBe(false);
  });

  it("accepts a plain decimal cost", () => {
    const r = parseForm(maintenanceFormSchema, fd({ ...valid, estimatedCost: "80" }));
    expect(r.ok && r.data.estimatedCost).toBe("80");
    for (const [input, out] of [["€1,250.50", "1250.50"], ["150.5", "150.5"], ["1,250", "1250"], ["99,9", "99.9"]]) {
      const r2 = parseForm(maintenanceFormSchema, fd({ ...valid, estimatedCost: input }));
      expect(r2.ok && r2.data.estimatedCost).toBe(out);
    }
  });

  it("keeps lastDoneAt when given", () => {
    const r = parseForm(maintenanceFormSchema, fd({ ...valid, lastDoneAt: "2026-04-10" }));
    expect(r.ok && r.data.lastDoneAt).toBe("2026-04-10");
  });

  it("rejects leadDays above 28", () => {
    const r = parseForm(maintenanceFormSchema, fd({ ...valid, leadDays: "29" }));
    expect(r).toEqual({ ok: false, error: "Aviso deve ser entre 1 e 28 dias antes" });
  });

  it("rejects an empty name", () => {
    const r = parseForm(maintenanceFormSchema, fd({ ...valid, name: "   " }));
    expect(r).toEqual({ ok: false, error: "Informe o nome" });
  });

  it("rejects a malformed cost", () => {
    const r = parseForm(maintenanceFormSchema, fd({ ...valid, estimatedCost: "abc" }));
    expect(r).toEqual({ ok: false, error: "Valor inválido" });
  });
});

describe("money upper bound", () => {
  it("accepts the numeric(10,2) maximum", () => {
    const r = parseForm(maintenanceFormSchema, fd({ ...valid, estimatedCost: "99999999,99" }));
    expect(r.ok).toBe(true);
  });

  it("rejects values above numeric(10,2)", () => {
    const r = parseForm(maintenanceFormSchema, fd({ ...valid, estimatedCost: "100000000" }));
    expect(r).toEqual({ ok: false, error: "Valor inválido" });
  });
});

describe("formDataToValues", () => {
  it("keeps string entries and skips $ACTION keys and files", () => {
    const f = fd({ name: "x", "$ACTION_ID_abc": "1", notes: "" });
    f.set("file", new Blob(["a"]), "a.txt");
    expect(formDataToValues(f)).toEqual({ name: "x", notes: "" });
  });
});

describe("doneFormSchema", () => {
  it("requires a date", () => {
    const r = parseForm(doneFormSchema, fd({ doneAt: "", cost: "", providerName: "", notes: "" }));
    expect(r).toEqual({ ok: false, error: "Data inválida" });
  });

  it("parses a done form", () => {
    const r = parseForm(doneFormSchema, fd({ doneAt: "2026-10-02", cost: "200,00", providerName: "João", notes: "" }));
    expect(r).toEqual({ ok: true, data: { doneAt: "2026-10-02", cost: "200.00", providerName: "João", notes: null } });
  });
});

describe("schedule fields", () => {
  it("defaults to after-done, not weekend-only", () => {
    const r = parseForm(maintenanceFormSchema, fd(valid));
    expect(r.ok && [r.data.scheduleMode, r.data.anchorDate, r.data.weekendOnly]).toEqual(["apos_feito", null, false]);
  });
  it("fixed date requires the date and drops lastDoneAt", () => {
    expect(parseForm(maintenanceFormSchema, fd({ ...valid, scheduleMode: "data_fixa" })).ok).toBe(false);
    const f = fd({ ...valid, scheduleMode: "data_fixa", anchorDate: "2027-03-15", weekendOnly: "on", lastDoneAt: "2026-01-01" });
    const r = parseForm(maintenanceFormSchema, f);
    expect(r.ok && [r.data.anchorDate, r.data.weekendOnly, r.data.lastDoneAt]).toEqual(["2027-03-15", true, null]);
  });
  it("accepts a form without lastDoneAt (fixed-date mode hides it)", () => {
    const f = fd({ ...valid, scheduleMode: "data_fixa", anchorDate: "2027-03-15" });
    f.delete("lastDoneAt");
    expect(parseForm(maintenanceFormSchema, f).ok).toBe(true);
  });
});
