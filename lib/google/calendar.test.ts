import { describe, expect, it, vi } from "vitest";
import {
  buildEventPayload,
  CalendarError,
  createCalendar,
  deleteEvent,
  reminderMinutes,
  upsertEvent,
  type EventSource,
} from "./calendar";

const m: EventSource = {
  id: "abc",
  name: "Limpeza ar condicionado",
  nextDueAt: "2026-10-31",
  leadDays: 14,
  checklist: ["Limpar filtros", "Verificar dreno"],
  providerName: "João Clima",
  providerPhone: "11 99999-0000",
  notes: "Unidade da sala",
};

function res(body: unknown, status = 200): Response {
  return new Response(status === 204 ? null : JSON.stringify(body), { status });
}

describe("reminderMinutes", () => {
  it("fires at 09:00 N days before an all-day event", () => {
    expect(reminderMinutes(1)).toBe(900);
    expect(reminderMinutes(28)).toBe(39780);
  });
});

describe("buildEventPayload", () => {
  it("builds an all-day event with email and popup reminders", () => {
    const p = buildEventPayload(m, "https://zelo.app");
    expect(p.summary).toBe("🔧 Limpeza ar condicionado");
    expect(p.status).toBe("confirmed");
    expect(p.start).toEqual({ date: "2026-10-31" });
    expect(p.end).toEqual({ date: "2026-11-01" });
    expect(p.reminders).toEqual({
      useDefault: false,
      overrides: [
        { method: "email", minutes: 19620 },
        { method: "popup", minutes: 900 },
      ],
    });
    expect(p.description).toContain("- Limpar filtros");
    expect(p.description).toContain("Fornecedor: João Clima — 11 99999-0000");
    expect(p.description).toContain("Obs: Unidade da sala");
    expect(p.description).toContain("https://zelo.app/m/abc/feito");
  });

  it("omits empty sections", () => {
    const p = buildEventPayload({ ...m, checklist: [], providerName: null, providerPhone: null, notes: null }, "https://zelo.app");
    expect(p.description).not.toContain("Checklist");
    expect(p.description).not.toContain("Fornecedor");
  });
});

describe("createCalendar", () => {
  it("creates the Manutenções calendar and returns its id", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(res({ id: "cal123" }));
    expect(await createCalendar("tok", "America/Sao_Paulo", fetchImpl)).toBe("cal123");
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://www.googleapis.com/calendar/v3/calendars");
    expect(init.method).toBe("POST");
    expect(init.headers.authorization).toBe("Bearer tok");
    expect(JSON.parse(init.body)).toEqual({ summary: "Manutenções", timeZone: "America/Sao_Paulo" });
  });
});

describe("upsertEvent", () => {
  const payload = buildEventPayload(m, "https://zelo.app");

  it("inserts when there is no event id", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(res({ id: "ev1" }));
    expect(await upsertEvent("tok", "a@group.calendar.google.com", null, payload, fetchImpl)).toBe("ev1");
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://www.googleapis.com/calendar/v3/calendars/a%40group.calendar.google.com/events");
    expect(init.method).toBe("POST");
  });

  it("patches an existing event", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(res({ id: "ev1" }));
    expect(await upsertEvent("tok", "cal", "ev1", payload, fetchImpl)).toBe("ev1");
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://www.googleapis.com/calendar/v3/calendars/cal/events/ev1");
    expect(init.method).toBe("PATCH");
  });

  it("re-creates the event if it was deleted in Google Calendar", async () => {
    const fetchImpl = vi.fn().mockResolvedValueOnce(res({}, 404)).mockResolvedValueOnce(res({ id: "ev2" }));
    expect(await upsertEvent("tok", "cal", "ev1", payload, fetchImpl)).toBe("ev2");
    expect(fetchImpl.mock.calls[1][1].method).toBe("POST");
  });

  it("throws CalendarError on other failures", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(res({}, 500));
    await expect(upsertEvent("tok", "cal", null, payload, fetchImpl)).rejects.toBeInstanceOf(CalendarError);
  });
});

describe("deleteEvent", () => {
  it("ignores events that are already gone", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(res({}, 410));
    await expect(deleteEvent("tok", "cal", "ev1", fetchImpl)).resolves.toBeUndefined();
  });

  it("throws on server errors", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(res({}, 500));
    await expect(deleteEvent("tok", "cal", "ev1", fetchImpl)).rejects.toBeInstanceOf(CalendarError);
  });
});
