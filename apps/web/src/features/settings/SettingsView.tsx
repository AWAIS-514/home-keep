import React from 'react';

import { SettingsView as FeatureSettingsView } from '@homekeep/features';
import type { SettingsTab } from '../../routes.config';

import { SettingsWebChrome } from './SettingsWebChrome';

export function SettingsView({ tab }: { tab: SettingsTab }): React.JSX.Element {
  return (
    <SettingsWebChrome>
      <FeatureSettingsView tab={tab} />
    </SettingsWebChrome>
  );
}
