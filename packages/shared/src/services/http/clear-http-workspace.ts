import { useHomeKeepDataStore } from '../../state';

export function clearHttpWorkspace(): void {
  useHomeKeepDataStore.getState().updateWorkspace({
    householdId: '',
    householdName: '',
    members: [],
    invitations: [],
    appliances: [],
    purchases: [],
    issues: [],
    repairs: [],
    maintenance: [],
    documents: [],
    reminders: [],
    activities: [],
    notifications: [],
  });
  useHomeKeepDataStore.setState({
    households: [],
    errorCodes: [],
    categories: [],
    brands: [],
    models: [],
    feedback: [],
    codeRequests: [],
    auditLogs: [],
  });
}
