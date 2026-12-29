import React from 'react';

import { QuickDecoder as FeatureQuickDecoder } from '@homekeep/features';

import { HomeWebChrome } from './HomeWebChrome';

export function QuickDecoder(): React.JSX.Element {
  return (
    <HomeWebChrome>
      <FeatureQuickDecoder />
    </HomeWebChrome>
  );
}
