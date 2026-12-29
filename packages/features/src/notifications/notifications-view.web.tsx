import React from 'react';
import { View } from 'react-native';

import { formatShortDate } from '@homekeep/shared';
import { AppButton, AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { useNotificationsWebChrome } from './components/web-chrome';
import { useNotificationsView } from './use-notifications-view';

export function NotificationsView(): React.JSX.Element {
  const { FormError, PageHeader, ReminderList, StateMessage, WebLink, createLayoutStyles } =
    useNotificationsWebChrome();
  const layout = createLayoutStyles(usePalette());
  const vm = useNotificationsView();

  return (
    <View style={layout.section}>
      <PageHeader eyebrow="Reminders" title="Notifications">
        {vm.hasUnread ? (
          <AppButton label="Mark All Read" variant="secondary" onPress={vm.markAllRead} />
        ) : null}
        <AppButton
          label="Send Test Reminder"
          variant="secondary"
          loading={vm.isPending}
          onPress={vm.handleTest}
        />
      </PageHeader>
      <FormError message={vm.errorMsg} />
      {vm.isMuted ? (
        <AppCard variant="copperSoft" style={layout.rowBetween}>
          <AppText variant="body">Reminders in HomeKeep are switched off.</AppText>
          <WebLink to="/settings/notifications">
            <AppText variant="bodyStrong" tone="copper">
              Change settings
            </AppText>
          </WebLink>
        </AppCard>
      ) : null}

      {vm.notifications.length === 0 ? (
        <StateMessage
          title="Nothing new"
          message="Reminders appear here while you use HomeKeep, before a deadline arrives."
        />
      ) : (
        <View style={layout.card}>
          {vm.notifications.map((item) => (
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
                  onPress={() => vm.open(item)}
                />
                <AppButton
                  size="sm"
                  label="Delete"
                  accessibilityLabel={`Delete notification: ${item.title}`}
                  variant="ghost"
                  onPress={() => vm.remove(item.id)}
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
      {vm.scheduled.length ? (
        <AppCard>
          <ReminderList reminders={vm.scheduled} />
        </AppCard>
      ) : (
        <AppText variant="body" tone="muted">
          Nothing is scheduled.
        </AppText>
      )}
    </View>
  );
}
