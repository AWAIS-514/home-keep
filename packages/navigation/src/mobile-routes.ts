import type { WebSection } from './web-routes';

/** React Navigation stack / tab names (apps/mobile). */
export type MobileRootScreen =
  | 'SplashAuth'
  | 'VerifyEmail'
  | 'Onboarding'
  | 'MainTabs'
  | 'ApplianceProfile'
  | 'ScanReceipt'
  | 'GlobalSearch'
  | 'AdminConsole'
  | 'Maintenance'
  | 'Documents'
  | 'Reports'
  | 'Household'
  | 'Settings'
  | 'ChangePassword';

export type MobileTab = 'Dashboard' | 'Appliances' | 'Decoder' | 'Purchases' | 'Hub';

/** Primary mobile destination for each web section (deep-link / docs map). */
export const WEB_SECTION_TO_MOBILE: Partial<
  Record<WebSection, { screen: MobileRootScreen; tab?: MobileTab }>
> = {
  auth: { screen: 'SplashAuth' },
  'verify-email': { screen: 'VerifyEmail' },
  home: { screen: 'MainTabs', tab: 'Dashboard' },
  appliances: { screen: 'MainTabs', tab: 'Appliances' },
  'appliance-detail': { screen: 'ApplianceProfile' },
  decoder: { screen: 'MainTabs', tab: 'Decoder' },
  purchases: { screen: 'MainTabs', tab: 'Purchases' },
  search: { screen: 'GlobalSearch' },
  care: { screen: 'Maintenance' },
  documents: { screen: 'Documents' },
  reports: { screen: 'Reports' },
  household: { screen: 'Household' },
  settings: { screen: 'Settings' },
};
