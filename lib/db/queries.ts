import { and, asc, desc, eq, isNull, sql } from "drizzle-orm";
import { db } from "./index";
import {
  accounts,
  categories,
  maintenanceLogs,
  maintenances,
  userSettings,
  type Category,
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

// Categories

export const CATEGORY_MAX_LEN = 40;

export function cleanCategoryName(name: string | null | undefined): string | null {
  const n = (name ?? "").replace(/\s+/g, " ").trim().slice(0, CATEGORY_MAX_LEN);
  return n === "" ? null : n;
}

export async function listCategories(userId: string): Promise<Category[]> {
  return db.select().from(categories).where(eq(categories.userId, userId)).orderBy(asc(sql`lower(${categories.name})`));
}

export async function getCategory(userId: string, id: string): Promise<Category | null> {
  if (!UUID_RE.test(id)) return null;
  const [row] = await db
    .select()
    .from(categories)
    .where(and(eq(categories.id, id), eq(categories.userId, userId)))
    .limit(1);
  return row ?? null;
}

/** Returns the id of the user's category with this name (case-insensitive), creating it if needed. */
export async function findOrCreateCategory(userId: string, rawName: string | null | undefined): Promise<string | null> {
  const name = cleanCategoryName(rawName);
  if (!name) return null;
  const match = and(eq(categories.userId, userId), sql`lower(${categories.name}) = lower(${name})`);
  const [existing] = await db.select({ id: categories.id }).from(categories).where(match).limit(1);
  if (existing) return existing.id;
  const [created] = await db.insert(categories).values({ userId, name }).onConflictDoNothing().returning({ id: categories.id });
  if (created) return created.id;
  const [raced] = await db.select({ id: categories.id }).from(categories).where(match).limit(1);
  return raced?.id ?? null;
}

export async function renameCategory(userId: string, id: string, rawName: string): Promise<"ok" | "invalid" | "duplicate"> {
  const name = cleanCategoryName(rawName);
  if (!name || !UUID_RE.test(id)) return "invalid";
  const [clash] = await db
    .select({ id: categories.id })
    .from(categories)
    .where(and(eq(categories.userId, userId), sql`lower(${categories.name}) = lower(${name})`))
    .limit(1);
  if (clash && clash.id !== id) return "duplicate";
  await db.update(categories).set({ name }).where(and(eq(categories.id, id), eq(categories.userId, userId)));
  return "ok";
}

/** Deletes the category; its maintenances stay, without a category. */
export async function deleteCategory(userId: string, id: string): Promise<void> {
  if (!UUID_RE.test(id)) return;
  await db.delete(categories).where(and(eq(categories.id, id), eq(categories.userId, userId)));
}

export async function countUncategorized(userId: string): Promise<number> {
  const [row] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(maintenances)
    .where(and(eq(maintenances.userId, userId), isNull(maintenances.categoryId)));
  return row?.n ?? 0;
}

export async function listMaintenancesInCategory(userId: string, categoryId: string): Promise<Maintenance[]> {
  if (!UUID_RE.test(categoryId)) return [];
  return db
    .select()
    .from(maintenances)
    .where(and(eq(maintenances.userId, userId), eq(maintenances.categoryId, categoryId)));
}
