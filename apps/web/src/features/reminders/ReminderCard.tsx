import React from 'react';

import { ReminderCard as FeatureReminderCard } from '@homekeep/features';
import type { Appliance } from '@homekeep/shared';

import { RemindersWebChrome } from './RemindersWebChrome';

export function ReminderCard({ appliance }: { appliance: Appliance }): React.JSX.Element {
  return (
    <RemindersWebChrome>
      <FeatureReminderCard appliance={appliance} />
    </RemindersWebChrome>
  );
}
