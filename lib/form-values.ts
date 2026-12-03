import type { Maintenance } from "@/lib/db/schema";
import type { IntervalUnit, MaintenanceType } from "@/lib/domain";
import type { Suggestion } from "@/lib/suggest/schema";

// Plain (non-client) module so server pages can build form values too.
export type MaintenanceFormValues = {
  name: string;
  category: string | null;
  type: MaintenanceType;
  intervalValue: number;
  intervalUnit: IntervalUnit;
  leadDays: number;
  checklist: string[];
  providerName: string | null;
  providerPhone: string | null;
  estimatedCost: string | null;
  notes: string | null;
  lastDoneAt: string | null;
};

export function suggestionToValues(s: Suggestion): MaintenanceFormValues {
  return {
    ...s,
    estimatedCost: s.estimatedCost == null ? null : String(s.estimatedCost),
    providerName: null,
    providerPhone: null,
    notes: null,
    lastDoneAt: null,
  };
}

export function maintenanceToValues(m: Maintenance, categoryName: string | null): MaintenanceFormValues {
  return {
    name: m.name,
    category: categoryName,
    type: m.type,
    intervalValue: m.intervalValue,
    intervalUnit: m.intervalUnit,
    leadDays: m.leadDays,
    checklist: m.checklist,
    providerName: m.providerName,
    providerPhone: m.providerPhone,
    estimatedCost: m.estimatedCost,
    notes: m.notes,
    lastDoneAt: m.lastDoneAt,
  };
}
