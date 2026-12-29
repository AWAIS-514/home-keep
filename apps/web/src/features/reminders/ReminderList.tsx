import React from 'react';

import { ReminderList as FeatureReminderList } from '@homekeep/features';
import type { ReminderItem } from '@homekeep/shared';

import { RemindersWebChrome } from './RemindersWebChrome';

export function ReminderList({
  reminders,
}: {
  reminders: readonly ReminderItem[];
}): React.JSX.Element {
  return (
    <RemindersWebChrome>
      <FeatureReminderList reminders={reminders} />
    </RemindersWebChrome>
  );
}
