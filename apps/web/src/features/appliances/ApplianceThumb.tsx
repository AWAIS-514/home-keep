import React from 'react';

import type { Appliance } from '@homekeep/shared';
import { ApplianceThumb as FeatureApplianceThumb } from '@homekeep/features';

import { AppliancesWebChrome } from './AppliancesWebChrome';

export function ApplianceThumb({
  appliance,
  size,
}: {
  appliance: Appliance;
  size?: number;
}): React.JSX.Element {
  return (
    <AppliancesWebChrome>
      <FeatureApplianceThumb appliance={appliance} size={size} />
    </AppliancesWebChrome>
  );
}
