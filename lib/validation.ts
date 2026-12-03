import { z } from "zod";
import { INTERVAL_UNITS, MAINTENANCE_TYPES, MAX_LEAD_DAYS } from "./domain";
import { SCHEDULE_MODES, WEEKEND_DAYS } from "./schedule";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida");

const optionalText = z.preprocess(
  (v) => (typeof v === "string" && v.trim() !== "" ? v.trim() : null),
  z.string().max(500).nullable(),
);

// Accepts "80", "150,50", "150.50", "€1,250.50", "€ 1.250,50" → "1250.50"
// The last "," or "." followed by 1–2 digits is the decimal separator; the others are thousands separators.
const optionalMoney = z.preprocess((v) => {
  if (typeof v !== "string") return null;
  let s = v.replace(/€|EUR|R\$|\s/gi, "");
  if (s === "") return null;
  const m = s.match(/^(.*)[.,](\d{1,2})$/);
  s = m ? `${m[1].replace(/[.,]/g, "")}.${m[2]}` : s.replace(/[.,]/g, "");
  return s;
}, z.string().regex(/^\d{1,8}(\.\d{1,2})?$/, "Valor inválido").nullable());

export const maintenanceFormSchema = z
  .object({
  name: z.string().trim().min(1, "Informe o nome").max(120, "Nome muito longo"),
  category: z.preprocess(
    (v) => (typeof v === "string" && v.trim() !== "" ? v.replace(/\s+/g, " ").trim() : null),
    z.string().max(40, "Categoria muito longa (máx. 40)").nullable(),
  ),
  type: z.enum(MAINTENANCE_TYPES, "Tipo inválido"),
  intervalValue: z.coerce.number().int().min(1, "Frequência inválida").max(365, "Frequência inválida"),
  intervalUnit: z.enum(INTERVAL_UNITS, "Unidade inválida"),
  leadDays: z.coerce
    .number()
    .int()
    .min(1, `Aviso deve ser entre 1 e ${MAX_LEAD_DAYS} dias antes`)
    .max(MAX_LEAD_DAYS, `Aviso deve ser entre 1 e ${MAX_LEAD_DAYS} dias antes`),
  checklist: z
    .string()
    .default("")
    .transform((s) =>
      s
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
    ),
  providerName: optionalText,
  providerPhone: optionalText,
  estimatedCost: optionalMoney,
  notes: optionalText,
  lastDoneAt: z.union([isoDate, z.literal("")]).optional().transform((v) => v || null),
  scheduleMode: z.enum(SCHEDULE_MODES).default("apos_feito"),
  anchorDate: z.union([isoDate, z.literal("")]).optional().transform((v) => v || null),
  weekendOnly: z.preprocess((v) => v === "on" || v === "true", z.boolean()),
  weekendDay: z.enum(WEEKEND_DAYS).default("qualquer"),
})
  .refine((d) => d.scheduleMode !== "data_fixa" || d.anchorDate, { message: "Informe a data fixa", path: ["anchorDate"] })
  .transform((d) => ({
    ...d,
    anchorDate: d.scheduleMode === "data_fixa" ? d.anchorDate : null,
    lastDoneAt: d.scheduleMode === "data_fixa" ? null : d.lastDoneAt,
  }));

export const doneFormSchema = z.object({
  doneAt: isoDate,
  cost: optionalMoney,
  providerName: optionalText,
  notes: optionalText,
});

export function parseForm<S extends z.ZodTypeAny>(
  schema: S,
  formData: FormData,
): { ok: true; data: z.infer<S> } | { ok: false; error: string } {
  const result = schema.safeParse(Object.fromEntries(formData));
  if (result.success) return { ok: true, data: result.data };
  return { ok: false, error: result.error.issues[0]?.message ?? "Dados inválidos" };
}

// Raw string fields of a submitted form, used to repopulate it after a server-side validation error.
export function formDataToValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [k, v] of formData.entries()) {
    if (typeof v === "string" && !k.startsWith("$ACTION")) values[k] = v;
  }
  return values;
}
