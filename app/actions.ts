"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  deleteCategory,
  deleteMaintenanceRow,
  findOrCreateCategory,
  getCalendarId,
  getMaintenance,
  insertLog,
  insertMaintenance,
  listCategories,
  listMaintenances,
  listMaintenancesInCategory,
  renameCategory,
  updateMaintenance,
} from "@/lib/db/queries";
import type { Maintenance } from "@/lib/db/schema";
import { appTimeZone } from "@/lib/env";
import type { FormState } from "@/lib/form-state";
import { deleteEvent } from "@/lib/google/calendar";
import { ReauthRequiredError } from "@/lib/google/oauth";
import { getGoogleAccessToken } from "@/lib/google/token";
import { getKit, kitFirstDue, planKit } from "@/lib/kits";
import { planNextDue, POSTPONE_OPTIONS, postponeDue, todayISO, toWeekend, type PostponeOption } from "@/lib/schedule";
import { requireUserId } from "@/lib/session";
import { suggest, type SuggestResult } from "@/lib/suggest";
import { askGemini } from "@/lib/suggest/gemini";
import { syncMaintenance } from "@/lib/sync";
import { defaultSyncDeps } from "@/lib/sync-deps";
import { doneFormSchema, formDataToValues, maintenanceFormSchema, parseForm } from "@/lib/validation";

async function syncOrReauth(userId: string, m: Maintenance): Promise<void> {
  try {
    await syncMaintenance(userId, m, defaultSyncDeps());
  } catch (e) {
    if (e instanceof ReauthRequiredError) redirect("/login?reauth=1");
    throw e;
  }
}

function revalidate(id?: string) {
  revalidatePath("/");
  revalidatePath("/categorias");
  if (id) revalidatePath(`/m/${id}`);
}

export async function suggestAction(text: string): Promise<SuggestResult> {
  const userId = await requireUserId();
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";
  const categories = (await listCategories(userId)).map((c) => c.name);
  const ask = apiKey ? (t: string) => askGemini(t, { apiKey, model, categories }) : null;
  return suggest(text.slice(0, 200), ask);
}

export async function createMaintenanceAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const userId = await requireUserId();
  const parsed = parseForm(maintenanceFormSchema, formData);
  if (!parsed.ok) return { error: parsed.error, values: formDataToValues(formData) };
  const { category, ...d } = parsed.data;
  const categoryId = await findOrCreateCategory(userId, category);

  const nextDueAt = planNextDue(d, { lastDoneAt: d.lastDoneAt, today: todayISO(appTimeZone()) });
  const row = await insertMaintenance({ ...d, categoryId, userId, nextDueAt, syncStatus: "pendente" });
  await syncOrReauth(userId, row);
  revalidate();
  redirect(`/m/${row.id}`);
}

export async function updateMaintenanceAction(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const userId = await requireUserId();
  const existing = await getMaintenance(userId, id);
  if (!existing) return { error: "Manutenção não encontrada" };
  const parsed = parseForm(maintenanceFormSchema, formData);
  if (!parsed.ok) return { error: parsed.error, values: formDataToValues(formData) };
  const { category, ...d } = parsed.data;
  const categoryId = await findOrCreateCategory(userId, category);

  const today = todayISO(appTimeZone());
  const ruleChanged =
    d.scheduleMode !== existing.scheduleMode ||
    d.anchorDate !== existing.anchorDate ||
    d.weekendOnly !== existing.weekendOnly ||
    d.weekendDay !== existing.weekendDay ||
    d.intervalValue !== existing.intervalValue ||
    d.intervalUnit !== existing.intervalUnit;
  // Keep the current due date unless the rule or the last-done date changed.
  const nextDueAt =
    d.scheduleMode === "data_fixa"
      ? ruleChanged
        ? planNextDue(d, { lastDoneAt: existing.lastDoneAt, today })
        : existing.nextDueAt
      : d.lastDoneAt
        ? planNextDue(d, { lastDoneAt: d.lastDoneAt, today })
        : d.weekendOnly
          ? toWeekend(existing.nextDueAt, d.weekendDay)
          : existing.nextDueAt;
  const lastDoneAt = d.scheduleMode === "data_fixa" ? existing.lastDoneAt : d.lastDoneAt;
  const row = await updateMaintenance(userId, id, { ...d, lastDoneAt, categoryId, nextDueAt, syncStatus: "pendente" });
  if (row) await syncOrReauth(userId, row);
  revalidate(id);
  redirect(`/m/${id}`);
}

export async function markDoneAction(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const userId = await requireUserId();
  const existing = await getMaintenance(userId, id);
  if (!existing) return { error: "Manutenção não encontrada" };
  const parsed = parseForm(doneFormSchema, formData);
  if (!parsed.ok) return { error: parsed.error, values: formDataToValues(formData) };
  const d = parsed.data;
  const providerName = d.providerName ?? existing.providerName;

  await insertLog({ maintenanceId: id, doneAt: d.doneAt, cost: d.cost, providerName, notes: d.notes });
  const row = await updateMaintenance(userId, id, {
    lastDoneAt: d.doneAt,
    nextDueAt: planNextDue(existing, {
      lastDoneAt: d.doneAt,
      today: todayISO(appTimeZone()),
      previousDue: existing.scheduleMode === "data_fixa" ? existing.nextDueAt : null,
    }),
    providerName,
    syncStatus: "pendente",
  });
  if (row) await syncOrReauth(userId, row);
  revalidate(id);
  redirect(`/m/${id}`);
}

export async function postponeAction(id: string, formData: FormData): Promise<void> {
  const userId = await requireUserId();
  const existing = await getMaintenance(userId, id);
  if (!existing || !existing.active) return;
  const raw = String(formData.get("by") ?? "");
  if (!(raw in POSTPONE_OPTIONS)) return;
  const row = await updateMaintenance(userId, id, {
    nextDueAt: postponeDue(existing, raw as PostponeOption),
    syncStatus: "pendente",
  });
  if (row) await syncOrReauth(userId, row);
  revalidate(id);
}

export async function togglePauseAction(id: string): Promise<void> {
  const userId = await requireUserId();
  const existing = await getMaintenance(userId, id);
  if (!existing) return;
  const row = await updateMaintenance(userId, id, { active: !existing.active, syncStatus: "pendente" });
  if (row) await syncOrReauth(userId, row);
  revalidate(id);
}

export async function deleteMaintenanceAction(id: string): Promise<void> {
  const userId = await requireUserId();
  const existing = await getMaintenance(userId, id);
  if (!existing) redirect("/");

  if (existing.calendarEventId) {
    let reauth = false;
    try {
      const token = await getGoogleAccessToken(userId);
      const calendarId = await getCalendarId(userId);
      if (calendarId) await deleteEvent(token, calendarId, existing.calendarEventId);
    } catch (e) {
      if (e instanceof ReauthRequiredError) reauth = true;
      else {
        // Best effort: the row goes away anyway; a leftover event can be deleted by hand.
        console.error("Falha ao remover evento do Google Calendar", e);
      }
    }
    // Keep the row so the event can still be removed after signing in again.
    if (reauth) redirect("/login?reauth=1");
  }
  await deleteMaintenanceRow(userId, id);
  revalidate();
  redirect("/");
}

export async function resyncAction(): Promise<void> {
  const userId = await requireUserId();
  const pending = (await listMaintenances(userId)).filter((m) => m.syncStatus === "pendente");
  for (const m of pending) await syncOrReauth(userId, m);
  revalidate();
}

export async function renameCategoryAction(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const userId = await requireUserId();
  const name = String(formData.get("name") ?? "");
  const result = await renameCategory(userId, id, name);
  if (result === "invalid") return { error: "Informe um nome (máx. 40 caracteres)", values: { name } };
  if (result === "duplicate") return { error: "Já existe uma categoria com esse nome", values: { name } };
  // Event titles carry the category name.
  for (const m of await listMaintenancesInCategory(userId, id)) await syncOrReauth(userId, m);
  revalidate();
  return undefined;
}

export async function deleteCategoryAction(id: string): Promise<void> {
  const userId = await requireUserId();
  const affected = await listMaintenancesInCategory(userId, id);
  await deleteCategory(userId, id);
  for (const m of affected) await syncOrReauth(userId, { ...m, categoryId: null });
  revalidate();
}

export async function createKitAction(slug: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const userId = await requireUserId();
  const kit = getKit(slug);
  if (!kit) return { error: "Kit não encontrado" };
  const selections = kit.items
    .filter((i) => formData.get(`sel_${i.key}`) === "on")
    .map((i) => ({ key: i.key, date: String(formData.get(`date_${i.key}`) ?? "") || null }));
  const plan = planKit(kit, selections);
  if (!plan.ok) return { error: plan.error, values: formDataToValues(formData) };

  const categoryId = await findOrCreateCategory(userId, String(formData.get("category") ?? "") || kit.defaultCategory);
  const today = todayISO(appTimeZone());
  const created: Maintenance[] = [];
  for (const item of plan.items) {
    const rule = {
      scheduleMode: item.scheduleMode,
      anchorDate: item.anchorDate,
      weekendOnly: item.weekendOnly ?? false,
      weekendDay: item.weekendDay ?? ("qualquer" as const),
      intervalValue: item.intervalValue,
      intervalUnit: item.intervalUnit,
      leadDays: item.leadDays,
    };
    created.push(
      await insertMaintenance({
        ...rule,
        userId,
        categoryId,
        name: item.name,
        type: item.type,
        checklist: item.checklist,
        estimatedCost: item.estimatedCost == null ? null : String(item.estimatedCost),
        notes: item.notes ?? null,
        lastDoneAt: item.lastDoneAt,
        nextDueAt: kitFirstDue(item, today) ?? planNextDue(rule, { lastDoneAt: item.lastDoneAt, today }),
        syncStatus: "pendente",
      }),
    );
  }
  for (const m of created) await syncOrReauth(userId, m);
  revalidate();
  redirect(categoryId ? `/?c=${categoryId}` : "/");
}
