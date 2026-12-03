import type { Maintenance, NewMaintenance } from "@/lib/db/schema";
import { buildEventPayload, type EventPayload } from "@/lib/google/calendar";
import { ReauthRequiredError } from "@/lib/google/oauth";

export type SyncDeps = {
  getToken: (userId: string) => Promise<string>;
  getCalendarId: (userId: string) => Promise<string | null>;
  setCalendarId: (userId: string, calendarId: string) => Promise<void>;
  createCalendar: (token: string) => Promise<string>;
  upsertEvent: (token: string, calendarId: string, eventId: string | null, payload: EventPayload) => Promise<string>;
  deleteEvent: (token: string, calendarId: string, eventId: string) => Promise<void>;
  save: (userId: string, id: string, patch: Partial<NewMaintenance>) => Promise<Maintenance | null>;
  getCategoryName: (userId: string, categoryId: string) => Promise<string | null>;
  appUrl: string;
};

async function ensureCalendarId(userId: string, token: string, deps: SyncDeps): Promise<string> {
  const existing = await deps.getCalendarId(userId);
  if (existing) return existing;
  const created = await deps.createCalendar(token);
  await deps.setCalendarId(userId, created);
  return created;
}

/** Pushes the maintenance state to Google Calendar. Never loses data: on failure it marks `pendente`. */
export async function syncMaintenance(userId: string, m: Maintenance, deps: SyncDeps): Promise<Maintenance> {
  try {
    const token = await deps.getToken(userId);
    const calendarId = await ensureCalendarId(userId, token, deps);
    let eventId = m.calendarEventId;
    if (m.active) {
      const categoryName = m.categoryId ? await deps.getCategoryName(userId, m.categoryId) : null;
      eventId = await deps.upsertEvent(token, calendarId, eventId, buildEventPayload({ ...m, categoryName }, deps.appUrl));
    } else if (eventId) {
      await deps.deleteEvent(token, calendarId, eventId);
      eventId = null;
    }
    return (await deps.save(userId, m.id, { calendarEventId: eventId, syncStatus: "ok" })) ?? m;
  } catch (e) {
    console.error("Falha ao sincronizar com o Google Calendar", e);
    await deps.save(userId, m.id, { syncStatus: "pendente" });
    if (e instanceof ReauthRequiredError) throw e;
    return { ...m, syncStatus: "pendente" };
  }
}
