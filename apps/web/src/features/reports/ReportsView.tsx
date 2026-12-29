import React from 'react';

import { ReportsView as FeatureReportsView } from '@homekeep/features';

import { ReportsWebChrome } from './ReportsWebChrome';

export function ReportsView(): React.JSX.Element {
  return (
    <ReportsWebChrome>
      <FeatureReportsView />
    </ReportsWebChrome>
  );
}
