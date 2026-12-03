import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Maintenance } from "@/lib/db/schema";
import { ReauthRequiredError } from "@/lib/google/oauth";
import { syncMaintenance, type SyncDeps } from "./sync";

function maint(over: Partial<Maintenance> = {}): Maintenance {
  return {
    id: "m1",
    userId: "u1",
    categoryId: null,
    scheduleMode: "apos_feito",
    anchorDate: null,
    weekendOnly: false,
    weekendDay: "qualquer",
    name: "Filtro",
    type: "renovacao",
    intervalValue: 6,
    intervalUnit: "meses",
    leadDays: 7,
    checklist: [],
    providerName: null,
    providerPhone: null,
    estimatedCost: null,
    lastDoneAt: null,
    nextDueAt: "2026-10-20",
    calendarEventId: null,
    syncStatus: "pendente",
    notes: null,
    active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...over,
  };
}

function deps(over: Partial<SyncDeps> = {}): SyncDeps {
  return {
    getToken: vi.fn().mockResolvedValue("tok"),
    getCalendarId: vi.fn().mockResolvedValue("cal"),
    setCalendarId: vi.fn().mockResolvedValue(undefined),
    createCalendar: vi.fn().mockResolvedValue("newcal"),
    upsertEvent: vi.fn().mockResolvedValue("ev1"),
    deleteEvent: vi.fn().mockResolvedValue(undefined),
    save: vi.fn(async (_u: string, _id: string, patch: Partial<Maintenance>) => maint(patch)),
    appUrl: "https://zelo.app",
    getCategoryName: vi.fn().mockResolvedValue(null),
    ...over,
  };
}

describe("syncMaintenance", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("upserts the event for an active maintenance and marks it ok", async () => {
    const d = deps();
    const out = await syncMaintenance("u1", maint(), d);
    expect(d.upsertEvent).toHaveBeenCalledWith("tok", "cal", null, expect.objectContaining({ summary: "🔧 Filtro" }));
    expect(d.save).toHaveBeenCalledWith("u1", "m1", { calendarEventId: "ev1", syncStatus: "ok" });
    expect(out.syncStatus).toBe("ok");
  });

  it("puts the category in the event title", async () => {
    const d = deps({ getCategoryName: vi.fn().mockResolvedValue("Carro") });
    await syncMaintenance("u1", maint({ name: "Seguro", categoryId: "c1" }), d);
    expect(d.getCategoryName).toHaveBeenCalledWith("u1", "c1");
    expect(d.upsertEvent).toHaveBeenCalledWith("tok", "cal", null, expect.objectContaining({ summary: "🔧 Carro · Seguro" }));
  });

  it("creates and stores the calendar on first use", async () => {
    const d = deps({ getCalendarId: vi.fn().mockResolvedValue(null) });
    await syncMaintenance("u1", maint(), d);
    expect(d.createCalendar).toHaveBeenCalledWith("tok");
    expect(d.setCalendarId).toHaveBeenCalledWith("u1", "newcal");
    expect(d.upsertEvent).toHaveBeenCalledWith("tok", "newcal", null, expect.anything());
  });

  it("deletes the event of a paused maintenance", async () => {
    const d = deps();
    await syncMaintenance("u1", maint({ active: false, calendarEventId: "ev9" }), d);
    expect(d.deleteEvent).toHaveBeenCalledWith("tok", "cal", "ev9");
    expect(d.upsertEvent).not.toHaveBeenCalled();
    expect(d.save).toHaveBeenCalledWith("u1", "m1", { calendarEventId: null, syncStatus: "ok" });
  });

  it("marks pendente and does not throw when Google fails", async () => {
    const d = deps({ upsertEvent: vi.fn().mockRejectedValue(new Error("500")) });
    const out = await syncMaintenance("u1", maint(), d);
    expect(d.save).toHaveBeenCalledWith("u1", "m1", { syncStatus: "pendente" });
    expect(out.syncStatus).toBe("pendente");
  });

  it("marks pendente and rethrows when re-login is required", async () => {
    const d = deps({ getToken: vi.fn().mockRejectedValue(new ReauthRequiredError()) });
    await expect(syncMaintenance("u1", maint(), d)).rejects.toBeInstanceOf(ReauthRequiredError);
    expect(d.save).toHaveBeenCalledWith("u1", "m1", { syncStatus: "pendente" });
  });
});
