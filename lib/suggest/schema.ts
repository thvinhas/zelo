import { z } from "zod";
import { INTERVAL_UNITS, MAINTENANCE_TYPES, MAX_LEAD_DAYS } from "@/lib/domain";

export const suggestionSchema = z.object({
  name: z.string().trim().min(1).max(120),
  type: z.enum(MAINTENANCE_TYPES),
  intervalValue: z.number().int().min(1).max(365),
  intervalUnit: z.enum(INTERVAL_UNITS),
  leadDays: z.number().int().min(1).max(MAX_LEAD_DAYS),
  checklist: z.array(z.string().trim().min(1).max(200)).max(15),
  estimatedCost: z.number().nonnegative().max(99_999_999).nullable(),
  // Broad group such as "Carro" or "Casa". Optional so older/odd AI answers still parse.
  category: z
    .string()
    .trim()
    .max(40)
    .nullish()
    .transform((v) => (v ? v : null)),
});

export type Suggestion = z.infer<typeof suggestionSchema>;
