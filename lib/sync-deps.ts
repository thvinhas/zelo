import { getCalendarId, getCategory, setCalendarId, updateMaintenance } from "@/lib/db/queries";
import { createCalendar, deleteEvent, upsertEvent } from "@/lib/google/calendar";
import { getGoogleAccessToken } from "@/lib/google/token";
import { appTimeZone, appUrl } from "@/lib/env";
import type { SyncDeps } from "./sync";

export function defaultSyncDeps(): SyncDeps {
  return {
    getToken: getGoogleAccessToken,
    getCalendarId,
    setCalendarId,
    createCalendar: (token) => createCalendar(token, appTimeZone()),
    upsertEvent: (token, calendarId, eventId, payload) => upsertEvent(token, calendarId, eventId, payload),
    deleteEvent: (token, calendarId, eventId) => deleteEvent(token, calendarId, eventId),
    save: updateMaintenance,
    getCategoryName: async (userId, categoryId) => (await getCategory(userId, categoryId))?.name ?? null,
    appUrl: appUrl(),
  };
}
