import React from 'react';
import { View } from 'react-native';

import {
  formatShortDate,
  type NotificationItem,
  useAuthStore,
  useHomeKeepDataStore,
} from '@homekeep/shared';
import { AppButton, AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { FormError, PageHeader, StateMessage, WebLink } from '../../components';
import { showToast } from '../../core/feedback';
import { useNavigation } from '../../core/navigation';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { ReminderList } from '../reminders';

export function NotificationsView(): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { navigate } = useNavigation();
  const { notifications, reminders } = useHomeKeepDataStore();
  const isMuted = useAuthStore((s) => s.user?.notifInApp === false);
  const { run, errorMsg, isPending } = useServiceAction();
  const hasUnread = notifications.some((n) => !n.read);
  const scheduled = reminders
    .filter((r) => !r.sent && !r.isOff)
    .sort((a, b) => a.targetDate.localeCompare(b.targetDate));

  const open = async (item: NotificationItem) => {
    if (!item.read) await run(() => services.notifications.markRead(item.id));
    navigate(item.targetPath);
  };

  const handleTest = async () => {
    const sent = await run(() => services.reminders.sendTest());
    if (sent) showToast('Test reminder delivered.');
  };

  return (
    <View style={layout.section}>
      <PageHeader eyebrow="Reminders" title="Notifications">
        {hasUnread ? (
          <AppButton
            label="Mark All Read"
            variant="secondary"
            onPress={() => run(() => services.notifications.markAllRead())}
          />
        ) : null}
        <AppButton
          label="Send Test Reminder"
          variant="secondary"
          loading={isPending}
          onPress={handleTest}
        />
      </PageHeader>
      <FormError message={errorMsg} />
      {isMuted ? (
        <AppCard variant="copperSoft" style={layout.rowBetween}>
          <AppText variant="body">Reminders in HomeKeep are switched off.</AppText>
          <WebLink to="/settings/notifications">
            <AppText variant="bodyStrong" tone="copper">
              Change settings
            </AppText>
          </WebLink>
        </AppCard>
      ) : null}

      {notifications.length === 0 ? (
        <StateMessage
          title="Nothing new"
          message="Reminders appear here while you use HomeKeep, before a deadline arrives."
        />
      ) : (
        <View style={layout.card}>
          {notifications.map((item) => (
            <AppCard key={item.id} style={layout.rowBetween}>
              <View style={layout.compactGap}>
                <View style={layout.linkRow}>
                  <AppText variant="bodyStrong" style={layout.shrink}>
                    {item.title}
                  </AppText>
                  {!item.read ? <StatusPill label="New" tone="copper" /> : null}
                </View>
                <AppText variant="body">{item.body}</AppText>
                <AppText variant="caption" tone="muted">
                  {formatShortDate(item.createdAt)}
                </AppText>
              </View>
              <View style={layout.linkRow}>
                <AppButton
                  size="sm"
                  label="Open"
                  accessibilityLabel={`Open ${item.title}`}
                  variant="secondary"
                  onPress={() => open(item)}
                />
                <AppButton
                  size="sm"
                  label="Delete"
                  accessibilityLabel={`Delete notification: ${item.title}`}
                  variant="ghost"
                  onPress={() => run(() => services.notifications.remove(item.id))}
                />
              </View>
            </AppCard>
          ))}
        </View>
      )}

      <AppText variant="titleMd" role="heading" aria-level={2}>
        Scheduled reminders
      </AppText>
      <AppText variant="caption" tone="muted">
        Added automatically from your warranties, return deadlines and maintenance.
      </AppText>
      {scheduled.length ? (
        <AppCard>
          <ReminderList reminders={scheduled} />
        </AppCard>
      ) : (
        <AppText variant="body" tone="muted">
          Nothing is scheduled.
        </AppText>
      )}
    </View>
  );
}
