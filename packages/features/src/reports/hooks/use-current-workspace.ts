import { useHomeKeepDataStore, type Workspace } from '@homekeep/shared';

export function useCurrentWorkspace(): Workspace {
  return {
    householdId: useHomeKeepDataStore((s) => s.householdId),
    householdName: useHomeKeepDataStore((s) => s.householdName),
    members: useHomeKeepDataStore((s) => s.members),
    invitations: useHomeKeepDataStore((s) => s.invitations),
    appliances: useHomeKeepDataStore((s) => s.appliances),
    purchases: useHomeKeepDataStore((s) => s.purchases),
    issues: useHomeKeepDataStore((s) => s.issues),
    repairs: useHomeKeepDataStore((s) => s.repairs),
    maintenance: useHomeKeepDataStore((s) => s.maintenance),
    documents: useHomeKeepDataStore((s) => s.documents),
    reminders: useHomeKeepDataStore((s) => s.reminders),
    activities: useHomeKeepDataStore((s) => s.activities),
    notifications: useHomeKeepDataStore((s) => s.notifications),
  };
}
