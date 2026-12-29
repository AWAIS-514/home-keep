export const MAINTENANCE_TEMPLATES = [
  { title: 'Clean washer drain filter', intervalDays: 90, estimatedCost: 0 },
  { title: 'Replace fridge water filter', intervalDays: 180, estimatedCost: 49 },
  { title: 'Descale dishwasher cycle', intervalDays: 30, estimatedCost: 14 },
  { title: 'Vacuum condenser coils', intervalDays: 180, estimatedCost: 0 },
] as const;

export type MaintenanceTemplateChoice = (typeof MAINTENANCE_TEMPLATES)[number];
