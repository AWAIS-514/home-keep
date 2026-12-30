import React from 'react';

import {
  ApplianceDetailView,
  ApplianceFormView,
  AppliancesView,
  AuthView,
  CareView,
  DecoderView,
  DocumentsView,
  HomeView,
  HouseholdView,
  JoinView,
  NotFoundView,
  NotificationsView,
  PurchaseDetailView,
  PurchaseFormView,
  PurchasesView,
  RepairDetailView,
  RepairFormView,
  RepairsView,
  ReportsView,
  SearchView,
  SettingsView,
  VerifyEmailView,
  WarrantiesView,
} from './features';
import type { ParsedWebRoute } from './routes.config';

export * from './routes.config';

export function renderWebPage(route: ParsedWebRoute, isAuthenticated: boolean): React.JSX.Element {
  switch (route.section) {
    case 'auth':
      return <AuthView />;
    case 'verify-email':
      return isAuthenticated ? <VerifyEmailView /> : <AuthView initialMode="verify" />;
    case 'appliances':
      return <AppliancesView />;
    case 'appliance-detail':
      return <ApplianceDetailView applianceId={route.param} />;
    case 'decoder':
      return <DecoderView brand={route.brand} code={route.code} />;
    case 'appliance-form':
      return <ApplianceFormView applianceId={route.param} />;
    case 'purchases':
      return <PurchasesView />;
    case 'purchase-detail':
      return <PurchaseDetailView purchaseId={route.param} />;
    case 'purchase-form':
      return <PurchaseFormView purchaseId={route.param} />;
    case 'warranties':
      return <WarrantiesView />;
    case 'notifications':
      return <NotificationsView />;
    case 'search':
      return <SearchView />;
    case 'repairs':
      return <RepairsView />;
    case 'repair-detail':
      return <RepairDetailView repairId={route.param} />;
    case 'repair-form':
      return <RepairFormView repairId={route.param} />;
    case 'care':
      return <CareView />;
    case 'documents':
      return <DocumentsView />;
    case 'reports':
      return <ReportsView />;
    case 'household':
      return <HouseholdView />;
    case 'join':
      return <JoinView code={route.param} />;
    case 'settings':
      return <SettingsView tab={route.settingsTab ?? 'profile'} />;
    case 'home':
      return isAuthenticated ? <HomeView /> : <AuthView />;
    default:
      return <NotFoundView />;
  }
}
