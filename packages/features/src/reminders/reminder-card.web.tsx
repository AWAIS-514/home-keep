import React, { useState } from 'react';

import {
  type Appliance,
  type ReminderItem,
  useAuthStore,
  useHomeKeepDataStore,
} from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { LEAD_DAY_OPTIONS } from './lead-day-options';
import { ReminderList } from './reminder-list.web';
import { useRemindersWebChrome } from './components/web-chrome';

export function ReminderCard({ appliance }: { appliance: Appliance }): React.JSX.Element {
  const { FormError, SelectField, createLayoutStyles, services, showToast, useServiceAction } =
    useRemindersWebChrome();
  const layout = createLayoutStyles(usePalette());
  const { run, errorMsg, isPending } = useServiceAction();
  const defaultLeadDays = useAuthStore((s) => s.user?.reminderLeadDays) ?? 7;
  const allReminders = useHomeKeepDataStore((s) => s.reminders);
  const purchases = useHomeKeepDataStore((s) => s.purchases);
  const boughtTogether = purchases
    .filter((p) => !p.archived && p.linkedApplianceIds.includes(appliance.id))
    .flatMap((p) => p.linkedApplianceIds);
  const reminders = allReminders.filter(
    (r) =>
      !r.isOff &&
      r.recordType !== 'maintenance' &&
      (r.applianceId === appliance.id ||
        (r.recordType === 'return_window' && boughtTogether.includes(r.applianceId ?? ''))),
  );

  const targets = [
    {
      value: 'return_window',
      label: 'Return deadline',
      date: appliance.returnWindow?.deadlineDate,
    },
    { value: 'warranty', label: 'Warranty end', date: appliance.warranty?.endDate },
  ].filter((target) => target.date);
  const [chosenTarget, setChosenTarget] = useState('');
  const [leadDays, setLeadDays] = useState(String(defaultLeadDays));
  const [channel, setChannel] = useState<ReminderItem['channel']>('in_app');
  const target = targets.find((t) => t.value === chosenTarget) ?? targets[0];

  const handleAdd = async () => {
    if (!target) return;
    const saved = await run(() =>
      services.reminders.create({
        applianceId: appliance.id,
        recordType: target.value as ReminderItem['recordType'],
        leadDays: Number(leadDays),
        channel,
      }),
    );
    if (saved) showToast('Reminder added.');
  };

  return (
    <AppCard style={layout.formCard}>
      <AppText variant="titleSm">Reminders</AppText>
      {reminders.length ? <ReminderList reminders={reminders} /> : null}
      {target ? (
        <>
          <div className="hk-form">
            <SelectField
              label="Remind me about"
              options={targets}
              value={target.value}
              onChange={setChosenTarget}
            />
            <SelectField
              label="When"
              options={LEAD_DAY_OPTIONS}
              value={leadDays}
              onChange={setLeadDays}
            />
            <SelectField
              label="How"
              options={[
                { value: 'in_app', label: 'In HomeKeep' },
                { value: 'email', label: 'By email (not connected yet)' },
              ]}
              value={channel}
              onChange={(value: string) => setChannel(value as ReminderItem['channel'])}
            />
          </div>
          <FormError message={errorMsg} />
          <AppButton
            label="Add Reminder"
            variant="secondary"
            loading={isPending}
            style={layout.startBtn}
            onPress={handleAdd}
          />
        </>
      ) : (
        <AppText variant="body" tone="muted">
          Record a warranty or return deadline first.
        </AppText>
      )}
    </AppCard>
  );
}
