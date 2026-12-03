import { addInterval } from "@/lib/schedule";

const BASE = "https://www.googleapis.com/calendar/v3";

export type EventSource = {
  id: string;
  name: string;
  nextDueAt: string;
  leadDays: number;
  checklist: string[];
  providerName: string | null;
  providerPhone: string | null;
  notes: string | null;
  categoryName?: string | null;
};

export type EventPayload = {
  status: "confirmed";
  summary: string;
  description: string;
  start: { date: string };
  end: { date: string };
  reminders: { useDefault: false; overrides: { method: "email" | "popup"; minutes: number }[] };
};

export class CalendarError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "CalendarError";
  }
}

// All-day reminders count back from 00:00 of the event day; -540 min puts them at 09:00.
export function reminderMinutes(daysBefore: number): number {
  return daysBefore * 1440 - 540;
}

export function buildEventPayload(m: EventSource, appUrl: string): EventPayload {
  const sections: string[] = [];
  if (m.checklist.length) sections.push(["Checklist:", ...m.checklist.map((i) => `- ${i}`)].join("\n"));
  if (m.providerName || m.providerPhone) {
    sections.push(`Fornecedor: ${[m.providerName, m.providerPhone].filter(Boolean).join(" — ")}`);
  }
  if (m.notes) sections.push(`Obs: ${m.notes}`);
  sections.push(`Marcar como feito: ${appUrl}/m/${m.id}/feito`);

  return {
    status: "confirmed",
    summary: m.categoryName ? `🔧 ${m.categoryName} · ${m.name}` : `🔧 ${m.name}`,
    description: sections.join("\n\n"),
    start: { date: m.nextDueAt },
    end: { date: addInterval(m.nextDueAt, 1, "dias") },
    reminders: {
      useDefault: false,
      overrides: [
        { method: "email", minutes: reminderMinutes(m.leadDays) },
        { method: "popup", minutes: reminderMinutes(1) },
      ],
    },
  };
}

async function call(
  token: string,
  path: string,
  method: string,
  body: unknown,
  fetchImpl: typeof fetch,
): Promise<Response> {
  return fetchImpl(`${BASE}${path}`, {
    method,
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function fail(res: Response, what: string): Promise<never> {
  const text = await res.text().catch(() => "");
  throw new CalendarError(res.status, `${what} falhou (${res.status}): ${text.slice(0, 200)}`);
}

export async function createCalendar(token: string, timeZone: string, fetchImpl: typeof fetch = fetch): Promise<string> {
  const res = await call(token, "/calendars", "POST", { summary: "Manutenções", timeZone }, fetchImpl);
  if (!res.ok) return fail(res, "Criar calendário");
  return ((await res.json()) as { id: string }).id;
}

export async function upsertEvent(
  token: string,
  calendarId: string,
  eventId: string | null,
  payload: EventPayload,
  fetchImpl: typeof fetch = fetch,
): Promise<string> {
  const cal = encodeURIComponent(calendarId);
  if (eventId) {
    const res = await call(token, `/calendars/${cal}/events/${encodeURIComponent(eventId)}`, "PATCH", payload, fetchImpl);
    if (res.ok) return ((await res.json()) as { id: string }).id;
    if (res.status !== 404 && res.status !== 410) return fail(res, "Atualizar evento");
  }
  const res = await call(token, `/calendars/${cal}/events`, "POST", payload, fetchImpl);
  if (!res.ok) return fail(res, "Criar evento");
  return ((await res.json()) as { id: string }).id;
}

export async function deleteEvent(
  token: string,
  calendarId: string,
  eventId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<void> {
  const res = await call(
    token,
    `/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(eventId)}`,
    "DELETE",
    undefined,
    fetchImpl,
  );
  if (res.ok || res.status === 404 || res.status === 410) return;
  return fail(res, "Remover evento");
}
