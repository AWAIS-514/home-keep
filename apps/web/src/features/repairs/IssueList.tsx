import React, { useState } from 'react';
import { View } from 'react-native';

import { formatShortDate, type Issue, useHomeKeepDataStore } from '@homekeep/shared';
import { AppButton, AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { ConfirmDialog, DetailList, FormError, WebLink } from '../../components';
import { showToast } from '../../core/feedback';
import { useNavigation } from '../../core/navigation';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { useHouseholdAccess } from '../sharing';
import { IssueDialog } from './IssueDialog';

export function IssueList({
  issues,
  showAppliance = false,
}: {
  issues: readonly Issue[];
  showAppliance?: boolean;
}): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { navigate } = useNavigation();
  const { appliances, repairs } = useHomeKeepDataStore();
  const { run, errorMsg, isPending } = useServiceAction();
  const { canEdit } = useHouseholdAccess();
  const [editing, setEditing] = useState<Issue | null>(null);
  const [deleting, setDeleting] = useState<Issue | null>(null);

  const handleDelete = async () => {
    if (!deleting) return;
    const deleted = await run(() => services.issues.remove(deleting.id));
    if (!deleted) return;
    setDeleting(null);
    showToast('Issue deleted.');
  };

  const renderAppliance = ({ applianceId }: Issue): React.ReactNode => {
    if (!showAppliance) return undefined;
    const appliance = appliances.find((a) => a.id === applianceId);
    if (!appliance) return 'Not linked';
    return <WebLink to={`/appliances/${appliance.id}`}>{appliance.name}</WebLink>;
  };

  return (
    <View style={layout.card}>
      {!deleting ? <FormError message={errorMsg} /> : null}
      {[...issues]
        .sort((a, b) => b.reportedDate.localeCompare(a.reportedDate))
        .map((issue) => {
          const isSolved = issue.status === 'resolved';
          const repair = repairs.find((r) => r.issueId === issue.id);
          return (
            <AppCard key={issue.id} style={layout.formCard}>
              <View style={layout.rowBetween}>
                <AppText variant="bodyStrong" style={layout.shrink}>
                  {issue.symptoms}
                </AppText>
                <StatusPill
                  label={isSolved ? 'Solved' : 'Open'}
                  tone={isSolved ? 'sage' : 'copper'}
                />
              </View>
              <DetailList
                rows={[
                  ['Appliance', renderAppliance(issue)],
                  ['Reported', formatShortDate(issue.reportedDate)],
                  ['Solved', issue.resolvedDate && formatShortDate(issue.resolvedDate)],
                  ['Error code', issue.errorCode],
                  ['Tried', issue.troubleshootingAttempted],
                  ['Outcome', issue.outcome],
                ]}
              />
              <View style={layout.linkRow}>
                {canEdit(issue) ? (
                  <AppButton
                    size="sm"
                    label={isSolved ? 'Reopen' : 'Mark Solved'}
                    accessibilityLabel={`${isSolved ? 'Reopen' : 'Mark solved'}: ${issue.symptoms}`}
                    variant="secondary"
                    onPress={() => run(() => services.issues.toggleResolved(issue.id))}
                  />
                ) : null}
                {repair ? (
                  <AppButton
                    size="sm"
                    label="View Repair"
                    accessibilityLabel={`View repair: ${issue.symptoms}`}
                    variant="secondary"
                    onPress={() => navigate(`/repairs/${repair.id}`)}
                  />
                ) : issue.applianceId && !isSolved ? (
                  <AppButton
                    size="sm"
                    label="Start a Repair"
                    accessibilityLabel={`Start a repair: ${issue.symptoms}`}
                    variant="secondary"
                    onPress={() => navigate(`/repairs/new?issue=${encodeURIComponent(issue.id)}`)}
                  />
                ) : null}
                {canEdit(issue) ? (
                  <>
                    <AppButton
                      size="sm"
                      label="Edit"
                      accessibilityLabel={`Edit issue: ${issue.symptoms}`}
                      variant="ghost"
                      onPress={() => setEditing(issue)}
                    />
                    <AppButton
                      size="sm"
                      label="Delete"
                      accessibilityLabel={`Delete issue: ${issue.symptoms}`}
                      variant="ghost"
                      onPress={() => setDeleting(issue)}
                    />
                  </>
                ) : null}
              </View>
            </AppCard>
          );
        })}
      {editing ? <IssueDialog issue={editing} onClose={() => setEditing(null)} /> : null}
      {deleting ? (
        <ConfirmDialog
          title="Delete this issue?"
          message={`“${deleting.symptoms}” will be removed for good. A repair started from it stays.`}
          confirmLabel="Delete Issue"
          isPending={isPending}
          errorMsg={errorMsg}
          onConfirm={handleDelete}
          onClose={() => setDeleting(null)}
        />
      ) : null}
    </View>
  );
}
