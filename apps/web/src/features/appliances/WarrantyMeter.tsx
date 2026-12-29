import React from 'react';

import type { Warranty } from '@homekeep/shared';
import { WarrantyMeter as FeatureWarrantyMeter } from '@homekeep/features';

import { AppliancesWebChrome } from './AppliancesWebChrome';

export function WarrantyMeter({
  warranty,
  label,
}: {
  warranty?: Warranty;
  label?: string;
}): React.JSX.Element {
  return (
    <AppliancesWebChrome>
      <FeatureWarrantyMeter warranty={warranty} label={label} />
    </AppliancesWebChrome>
  );
}
