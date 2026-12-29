import React from 'react';

import { OnboardingView as FeatureOnboardingView } from '@homekeep/features';

import { SettingsWebChrome } from '../settings/SettingsWebChrome';

export function OnboardingView(): React.JSX.Element {
  return (
    <SettingsWebChrome>
      <FeatureOnboardingView />
    </SettingsWebChrome>
  );
}
