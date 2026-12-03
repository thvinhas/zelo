import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  integer,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { AdapterAccountType } from "next-auth/adapters";
import { INTERVAL_UNITS, MAINTENANCE_TYPES } from "@/lib/domain";
import { SCHEDULE_MODES, WEEKEND_DAYS } from "@/lib/schedule";

// Auth.js tables (shape required by @auth/drizzle-adapter)
export const users = pgTable("user", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: timestamp("emailVerified", { mode: "date" }),
  image: text("image"),
});

export const accounts = pgTable(
  "account",
  {
    userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (a) => [primaryKey({ columns: [a.provider, a.providerAccountId] })],
);

export const sessions = pgTable("session", {
  sessionToken: text("sessionToken").primaryKey(),
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verificationToken",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (vt) => [primaryKey({ columns: [vt.identifier, vt.token] })],
);

// Domain tables
export const maintenanceType = pgEnum("maintenance_type", MAINTENANCE_TYPES);
export const intervalUnit = pgEnum("interval_unit", INTERVAL_UNITS);
export const syncStatus = pgEnum("sync_status", ["ok", "pendente"]);
export const scheduleMode = pgEnum("schedule_mode", SCHEDULE_MODES);
export const weekendDay = pgEnum("weekend_day", WEEKEND_DAYS);

export const userSettings = pgTable("user_settings", {
  userId: text("user_id").primaryKey().references(() => users.id, { onDelete: "cascade" }),
  calendarId: text("calendar_id"),
});

// User-defined groups, e.g. "Carro" holding "Revisão", "Motor tax", "Seguro".
export const categories = pgTable(
  "categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (c) => [uniqueIndex("categories_user_name_idx").on(c.userId, sql`lower(${c.name})`)],
);

export const maintenances = pgTable("maintenances", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  categoryId: uuid("category_id").references(() => categories.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  type: maintenanceType("type").notNull(),
  intervalValue: integer("interval_value").notNull(),
  intervalUnit: intervalUnit("interval_unit").notNull(),
  // apos_feito: counts from the last time it was done. data_fixa: always on anchor_date's dates.
  scheduleMode: scheduleMode("schedule_mode").notNull().default("apos_feito"),
  anchorDate: date("anchor_date"),
  // Weekday due dates move to the following Saturday.
  weekendOnly: boolean("weekend_only").notNull().default(false),
  // qualquer: Sat or Sun (weekday → Saturday); sabado / domingo: always that day.
  weekendDay: weekendDay("weekend_day").notNull().default("qualquer"),
  leadDays: integer("lead_days").notNull(),
  checklist: text("checklist").array().notNull().default(sql`'{}'::text[]`),
  providerName: text("provider_name"),
  providerPhone: text("provider_phone"),
  estimatedCost: numeric("estimated_cost", { precision: 10, scale: 2 }),
  lastDoneAt: date("last_done_at"),
  nextDueAt: date("next_due_at").notNull(),
  calendarEventId: text("calendar_event_id"),
  syncStatus: syncStatus("sync_status").notNull().default("pendente"),
  notes: text("notes"),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const maintenanceLogs = pgTable("maintenance_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  maintenanceId: uuid("maintenance_id").notNull().references(() => maintenances.id, { onDelete: "cascade" }),
  doneAt: date("done_at").notNull(),
  cost: numeric("cost", { precision: 10, scale: 2 }),
  providerName: text("provider_name"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Category = typeof categories.$inferSelect;
export type Maintenance = typeof maintenances.$inferSelect;
export type NewMaintenance = typeof maintenances.$inferInsert;
export type MaintenanceLog = typeof maintenanceLogs.$inferSelect;
export type NewMaintenanceLog = typeof maintenanceLogs.$inferInsert;
