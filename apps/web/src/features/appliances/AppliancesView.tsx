import React from 'react';

import { AppliancesView as FeatureAppliancesView } from '@homekeep/features';

import { AppliancesWebChrome } from './AppliancesWebChrome';

export function AppliancesView(): React.JSX.Element {
  return (
    <AppliancesWebChrome>
      <FeatureAppliancesView />
    </AppliancesWebChrome>
  );
}
