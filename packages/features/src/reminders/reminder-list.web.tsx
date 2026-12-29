import React from 'react';
import { View } from 'react-native';

import { formatShortDate, type ReminderItem } from '@homekeep/shared';
import { AppButton, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { DEADLINE_TYPE_LABELS } from './deadline-type-labels';
import { getReminderStatus } from './helpers/get-reminder-status.helper';
import { useRemindersWebChrome } from './components/web-chrome';

export function ReminderList({
  reminders,
}: {
  reminders: readonly ReminderItem[];
}): React.JSX.Element {
  const { FormError, createLayoutStyles, services, showToast, useServiceAction } =
    useRemindersWebChrome();
  const layout = createLayoutStyles(usePalette());
  const { run, errorMsg } = useServiceAction();

  const handleRemove = async (id: string) => {
    const removed = await run(() => services.reminders.remove(id));
    if (removed) showToast('Reminder removed.');
  };

  return (
    <View style={layout.card}>
      <FormError message={errorMsg} />
      {reminders.map((reminder) => (
        <View key={reminder.id} style={layout.rowBetween}>
          <View style={layout.compactGap}>
            <AppText variant="bodyStrong">{reminder.title}</AppText>
            <AppText variant="caption" tone="muted">
              {DEADLINE_TYPE_LABELS[reminder.recordType]} • {formatShortDate(reminder.targetDate)}
            </AppText>
          </View>
          <View style={layout.linkRow}>
            <StatusPill
              label={getReminderStatus(reminder)}
              tone={reminder.sent ? 'sage' : 'copper'}
              style={layout.rowPill}
            />
            <AppButton
              size="sm"
              label="Remove"
              accessibilityLabel={`Remove reminder ${getReminderStatus(reminder)}: ${reminder.title}`}
              variant="ghost"
              onPress={() => handleRemove(reminder.id)}
            />
          </View>
        </View>
      ))}
    </View>
  );
}
