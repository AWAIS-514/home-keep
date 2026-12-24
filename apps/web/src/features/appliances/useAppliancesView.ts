import { useState } from 'react';

import { type Appliance, type ApplianceStatus, useHomeKeepDataStore } from '@homekeep/shared';

export function matchesAppliance(appliance: Appliance, query: string): boolean {
  const { name, brand, model, serialNumber, category, roomLocation } = appliance;
  return [name, brand, model, serialNumber, category, roomLocation]
    .join(' ')
    .toLowerCase()
    .includes(query.trim().toLowerCase());
}

export type ApplianceDisplay = 'table' | 'cards';

export function useAppliancesView() {
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const [display, setDisplay] = useState<ApplianceDisplay>('table');
  const [query, setQuery] = useState('');
  const [room, setRoom] = useState('');
  const [status, setStatus] = useState<'' | ApplianceStatus>('');

  return {
    hasAppliances: appliances.length > 0,
    rooms: [...new Set(appliances.map((a) => a.roomLocation))].sort(),
    visible: appliances.filter(
      (a) =>
        (!room || a.roomLocation === room) &&
        (!status || a.status === status) &&
        matchesAppliance(a, query),
    ),
    display,
    setDisplay,
    query,
    setQuery,
    room,
    setRoom,
    status,
    setStatus,
  };
}
