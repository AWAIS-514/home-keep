import React, { useState } from 'react';

import type { User } from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { CheckboxField, FormError, SelectField } from '../../components';
import { showToast } from '../../core/feedback';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { LEAD_DAY_OPTIONS } from '../reminders';

type NotificationKey =
  'notifInApp' | 'notifEmail' | 'notifReturn' | 'notifWarranty' | 'notifMaintenance';

const CHANNELS: readonly [NotificationKey, string][] = [
  ['notifInApp', 'In HomeKeep'],
  ['notifEmail', 'By email (starts when email is connected)'],
];

const TOPICS: readonly [NotificationKey, string][] = [
  ['notifReturn', 'Return deadlines'],
  ['notifWarranty', 'Warranty expiry'],
  ['notifMaintenance', 'Maintenance due'],
];

export function NotificationSettings({ user }: { user: User }): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { run, errorMsg, isPending } = useServiceAction();
  const [choices, setChoices] = useState<Record<NotificationKey, boolean>>({
    notifInApp: user.notifInApp,
    notifEmail: user.notifEmail,
    notifReturn: user.notifReturn,
    notifWarranty: user.notifWarranty,
    notifMaintenance: user.notifMaintenance,
  });
  const [leadDays, setLeadDays] = useState(String(user.reminderLeadDays));

  const renderChoices = (items: readonly [NotificationKey, string][]) =>
    items.map(([key, label]) => (
      <CheckboxField
        key={key}
        label={label}
        checked={choices[key]}
        onChange={(checked) => setChoices((current) => ({ ...current, [key]: checked }))}
      />
    ));

  const handleSave = async () => {
    const saved = await run(() =>
      services.auth.updateProfile({ ...choices, reminderLeadDays: Number(leadDays) }),
    );
    if (saved) showToast('Notification settings saved.');
  };

  return (
    <AppCard style={layout.formCard}>
      <AppText variant="titleSm">Where to remind me</AppText>
      <div>{renderChoices(CHANNELS)}</div>
      <AppText variant="titleSm">What to remind me about</AppText>
      <div>{renderChoices(TOPICS)}</div>
      <SelectField
        label="Usual reminder time"
        hint="Used for new reminders. You can change it on each one."
        options={LEAD_DAY_OPTIONS}
        value={leadDays}
        onChange={setLeadDays}
      />
      <FormError message={errorMsg} />
      <AppButton
        label="Save Notifications"
        loading={isPending}
        style={layout.startBtn}
        onPress={handleSave}
      />
    </AppCard>
  );
}
