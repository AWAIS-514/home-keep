import React from 'react';

import { WarrantiesView as FeatureWarrantiesView } from '@homekeep/features';

import { WarrantiesWebChrome } from './WarrantiesWebChrome';

export function WarrantiesView(): React.JSX.Element {
  return (
    <WarrantiesWebChrome>
      <FeatureWarrantiesView />
    </WarrantiesWebChrome>
  );
}
