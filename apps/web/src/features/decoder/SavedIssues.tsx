import React from 'react';
import { View } from 'react-native';

import { formatShortDate, useHomeKeepDataStore } from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { FormError } from '../../components';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { useHouseholdAccess } from '../sharing';

/** Issues saved from the decoder, including those not linked to an appliance. */
export function SavedIssues(): React.JSX.Element | null {
  const layout = createWebLayoutStyles(usePalette());
  const { issues, appliances } = useHomeKeepDataStore();
  const { run, errorMsg } = useServiceAction();
  const { canEdit } = useHouseholdAccess();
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
              onPress={() => run(() => services.issues.toggleResolved(issue.id))}
            />
          ) : null}
        </AppCard>
      ))}
    </View>
  );
}
