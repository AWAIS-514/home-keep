import React from 'react';

import { VerifyEmailView as FeatureVerifyEmailView } from '@homekeep/features';

import { SettingsWebChrome } from '../settings/SettingsWebChrome';

export function VerifyEmailView(): React.JSX.Element {
  return (
    <SettingsWebChrome>
      <FeatureVerifyEmailView />
    </SettingsWebChrome>
  );
}
