import React from 'react';

import { ApplianceDetailView as FeatureApplianceDetailView } from '@homekeep/features';

import { AppliancesWebChrome } from './AppliancesWebChrome';

export function ApplianceDetailView({ applianceId }: { applianceId?: string }): React.JSX.Element {
  return (
    <AppliancesWebChrome>
      <FeatureApplianceDetailView applianceId={applianceId} />
    </AppliancesWebChrome>
  );
}
