import React from 'react';

import { CareView as FeatureCareView } from '@homekeep/features';

import { CareWebChrome } from './CareWebChrome';

export function CareView(): React.JSX.Element {
  return (
    <CareWebChrome>
      <FeatureCareView />
    </CareWebChrome>
  );
}
