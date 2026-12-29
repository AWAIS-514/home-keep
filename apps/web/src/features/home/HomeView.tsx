import React from 'react';

import { HomeView as FeatureHomeView } from '@homekeep/features';

import { HomeWebChrome } from './HomeWebChrome';

export function HomeView(): React.JSX.Element {
  return (
    <HomeWebChrome>
      <FeatureHomeView />
    </HomeWebChrome>
  );
}
