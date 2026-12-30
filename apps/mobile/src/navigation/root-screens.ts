import { AdminConsoleScreen } from '../features/admin';
import { ApplianceProfileScreen } from '../features/appliances';
import { MaintenanceScreen } from '../features/care';
import { DocumentsScreen } from '../features/documents';
import { HouseholdScreen } from '../features/household';
import { ScanReceiptScreen } from '../features/purchases';
import { ReportsScreen } from '../features/reports';
import { GlobalSearchScreen } from '../features/search';
import { ChangePasswordScreen, SettingsScreen } from '../features/settings';
import type { RootStackParamList, TitledRootScreenEntry } from './types';

export const TITLED_ROOT_SCREENS = {
  ApplianceProfile: { component: ApplianceProfileScreen, title: 'Appliance Profile' },
  ScanReceipt: { component: ScanReceiptScreen, title: 'Scan Receipt' },
  GlobalSearch: { component: GlobalSearchScreen, title: 'Search Vault' },
  AdminConsole: { component: AdminConsoleScreen, title: 'Admin & Content' },
  Maintenance: { component: MaintenanceScreen, title: 'Care Schedule' },
  Documents: { component: DocumentsScreen, title: 'Documents Vault' },
  Reports: { component: ReportsScreen, title: 'Spend Analytics' },
  Household: { component: HouseholdScreen, title: 'Household & Roles' },
  Settings: { component: SettingsScreen, title: 'Settings & Privacy' },
  ChangePassword: { component: ChangePasswordScreen, title: 'Change Password' },
} as const satisfies Partial<Record<keyof RootStackParamList, TitledRootScreenEntry>>;
