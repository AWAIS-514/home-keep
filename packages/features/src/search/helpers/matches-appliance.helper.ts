import type { Appliance } from '@homekeep/shared';

export function matchesAppliance(appliance: Appliance, query: string): boolean {
  const { name, brand, model, serialNumber, category, roomLocation } = appliance;
  return [name, brand, model, serialNumber, category, roomLocation]
    .join(' ')
    .toLowerCase()
    .includes(query.trim().toLowerCase());
}
