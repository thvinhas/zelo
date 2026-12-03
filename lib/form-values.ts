import type { Maintenance } from "@/lib/db/schema";
import type { IntervalUnit, MaintenanceType } from "@/lib/domain";
import { fixedOccurrenceOnOrBefore, type ScheduleMode, type WeekendDay } from "@/lib/schedule";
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
  scheduleMode: ScheduleMode;
  anchorDate: string | null;
  weekendOnly: boolean;
  weekendDay: WeekendDay;
};

export function suggestionToValues(s: Suggestion): MaintenanceFormValues {
  return {
    ...s,
    estimatedCost: s.estimatedCost == null ? null : String(s.estimatedCost),
    providerName: null,
    providerPhone: null,
    notes: null,
    lastDoneAt: null,
    scheduleMode: "apos_feito",
    anchorDate: null,
    weekendOnly: false,
    weekendDay: "qualquer",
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
    scheduleMode: m.scheduleMode,
    // For fixed dates, edit the upcoming date; the rule stays anchored to the same day.
    anchorDate:
      m.scheduleMode === "data_fixa"
        ? m.anchorDate
          ? fixedOccurrenceOnOrBefore(m.anchorDate, m.intervalValue, m.intervalUnit, m.nextDueAt)
          : m.nextDueAt
        : null,
    weekendOnly: m.weekendOnly,
    weekendDay: m.weekendDay,
  };
}
