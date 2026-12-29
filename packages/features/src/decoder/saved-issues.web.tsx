import React from 'react';
import { View } from 'react-native';

import { formatShortDate, useHomeKeepDataStore } from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { useDecoderWebChrome } from './components/web-chrome';

/** Issues saved from the decoder, including those not linked to an appliance. */
export function SavedIssues(): React.JSX.Element | null {
  const chrome = useDecoderWebChrome();
  const layout = chrome.createLayoutStyles(usePalette());
  const issues = useHomeKeepDataStore((s) => s.issues);
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const { run, errorMsg } = chrome.useServiceAction();
  const canEdit = chrome.useCanEditIssue();
  const { FormError } = chrome;
  const saved = issues.filter((issue) => issue.errorCode);
  if (saved.length === 0) return null;

  return (
    <View style={layout.card}>
      <AppText variant="titleMd" role="heading" aria-level={2}>
        Your saved issues
      </AppText>
      <FormError message={errorMsg} />
      {saved.map((issue) => (
        <AppCard key={issue.id} style={layout.rowBetween}>
          <View style={layout.compactGap}>
            <AppText variant="bodyStrong">{issue.symptoms}</AppText>
            <AppText variant="caption" tone="muted">
              {appliances.find((a) => a.id === issue.applianceId)?.name ?? 'Not linked'} •{' '}
              {formatShortDate(issue.reportedDate)} •{' '}
              {issue.status === 'resolved' ? 'Solved' : 'Open'}
            </AppText>
          </View>
          {canEdit(issue) ? (
            <AppButton
              size="sm"
              label={issue.status === 'resolved' ? 'Reopen' : 'Mark Solved'}
              accessibilityLabel={`${issue.status === 'resolved' ? 'Reopen' : 'Mark solved'}: ${issue.symptoms}`}
              variant="secondary"
              onPress={() => run(() => chrome.services.issues.toggleResolved(issue.id))}
            />
          ) : null}
        </AppCard>
      ))}
    </View>
  );
}
