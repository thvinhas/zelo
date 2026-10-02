import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "./index";
import {
  accounts,
  maintenanceLogs,
  maintenances,
  userSettings,
  type Maintenance,
  type MaintenanceLog,
  type NewMaintenance,
  type NewMaintenanceLog,
} from "./schema";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function listMaintenances(userId: string): Promise<Maintenance[]> {
  return db.select().from(maintenances).where(eq(maintenances.userId, userId)).orderBy(asc(maintenances.nextDueAt));
}

export async function getMaintenance(userId: string, id: string): Promise<Maintenance | null> {
  if (!UUID_RE.test(id)) return null;
  const [row] = await db
    .select()
    .from(maintenances)
    .where(and(eq(maintenances.id, id), eq(maintenances.userId, userId)))
    .limit(1);
  return row ?? null;
}

export async function insertMaintenance(values: NewMaintenance): Promise<Maintenance> {
  const [row] = await db.insert(maintenances).values(values).returning();
  return row;
}

export async function updateMaintenance(
  userId: string,
  id: string,
  patch: Partial<NewMaintenance>,
): Promise<Maintenance | null> {
  const [row] = await db
    .update(maintenances)
    .set({ ...patch, updatedAt: new Date() })
    .where(and(eq(maintenances.id, id), eq(maintenances.userId, userId)))
    .returning();
  return row ?? null;
}

export async function deleteMaintenanceRow(userId: string, id: string): Promise<void> {
  await db.delete(maintenances).where(and(eq(maintenances.id, id), eq(maintenances.userId, userId)));
}

export async function insertLog(values: NewMaintenanceLog): Promise<void> {
  await db.insert(maintenanceLogs).values(values);
}

export async function listLogs(maintenanceId: string): Promise<MaintenanceLog[]> {
  return db
    .select()
    .from(maintenanceLogs)
    .where(eq(maintenanceLogs.maintenanceId, maintenanceId))
    .orderBy(desc(maintenanceLogs.doneAt));
}

export async function getCalendarId(userId: string): Promise<string | null> {
  const [row] = await db.select().from(userSettings).where(eq(userSettings.userId, userId)).limit(1);
  return row?.calendarId ?? null;
}

export async function setCalendarId(userId: string, calendarId: string): Promise<void> {
  await db
    .insert(userSettings)
    .values({ userId, calendarId })
    .onConflictDoUpdate({ target: userSettings.userId, set: { calendarId } });
}

export async function getGoogleAccount(userId: string) {
  const [row] = await db
    .select()
    .from(accounts)
    .where(and(eq(accounts.userId, userId), eq(accounts.provider, "google")))
    .limit(1);
  return row ?? null;
}

export async function updateGoogleTokens(
  providerAccountId: string,
  t: { access_token: string; expires_at: number | null; refresh_token?: string | null; scope?: string | null },
): Promise<void> {
  await db
    .update(accounts)
    .set({
      access_token: t.access_token,
      expires_at: t.expires_at,
      ...(t.refresh_token ? { refresh_token: t.refresh_token } : {}),
      ...(t.scope ? { scope: t.scope } : {}),
    })
    .where(and(eq(accounts.provider, "google"), eq(accounts.providerAccountId, providerAccountId)));
}
