import type { NavigatorScreenParams } from '@react-navigation/native';

export type MainTabParamList = {
  Dashboard: undefined;
  Appliances: undefined;
  Decoder: undefined;
  Purchases: undefined;
  Hub: undefined;
};

export type RootStackParamList = {
  SplashAuth: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  ApplianceProfile: { applianceId: string };
  ScanReceipt: { purchaseId?: string } | undefined;
  GlobalSearch: undefined;
  AdminConsole: undefined;
  Maintenance: undefined;
  Documents: undefined;
  Reports: undefined;
  Household: undefined;
  Settings: undefined;
};
