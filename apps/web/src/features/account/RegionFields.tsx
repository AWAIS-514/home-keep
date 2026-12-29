import React from 'react';

import { RegionFields as FeatureRegionFields, type RegionValues } from '@homekeep/features';

import { SettingsWebChrome } from '../settings/SettingsWebChrome';

export type { RegionValues };

export function RegionFields(props: {
  values: RegionValues;
  onChange: (patch: Partial<RegionValues>) => void;
}): React.JSX.Element {
  return (
    <SettingsWebChrome>
      <FeatureRegionFields {...props} />
    </SettingsWebChrome>
  );
}
