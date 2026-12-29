import React from 'react';
import { View } from 'react-native';

import { formatShortDate, type Issue } from '@homekeep/shared';
import { AppButton, AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { IssueDialog } from './issue-dialog.web';
import { useRepairsWebChrome } from './components/web-chrome';
import { useIssueList } from './hooks/use-issue-list';

export function IssueList({
  issues,
  showAppliance = false,
}: {
  issues: readonly Issue[];
  showAppliance?: boolean;
}): React.JSX.Element {
  const { ConfirmDialog, DetailList, FormError, WebLink, createLayoutStyles } =
    useRepairsWebChrome();
  const layout = createLayoutStyles(usePalette());
  const vm = useIssueList();

  const renderAppliance = ({ applianceId }: Issue): React.ReactNode => {
    if (!showAppliance) return undefined;
    const appliance = vm.appliances.find((a) => a.id === applianceId);
    if (!appliance) return 'Not linked';
    return <WebLink to={`/appliances/${appliance.id}`}>{appliance.name}</WebLink>;
  };

  return (
    <View style={layout.card}>
      {!vm.deleting ? <FormError message={vm.errorMsg} /> : null}
      {[...issues]
        .sort((a, b) => b.reportedDate.localeCompare(a.reportedDate))
        .map((issue) => {
          const isSolved = issue.status === 'resolved';
          const repair = vm.repairs.find((r) => r.issueId === issue.id);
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
                {vm.canEdit(issue) ? (
                  <AppButton
                    size="sm"
                    label={isSolved ? 'Reopen' : 'Mark Solved'}
                    accessibilityLabel={`${isSolved ? 'Reopen' : 'Mark solved'}: ${issue.symptoms}`}
                    variant="secondary"
                    onPress={() => vm.toggleResolved(issue.id)}
                  />
                ) : null}
                {repair ? (
                  <AppButton
                    size="sm"
                    label="View Repair"
                    accessibilityLabel={`View repair: ${issue.symptoms}`}
                    variant="secondary"
                    onPress={() => vm.navigate(`/repairs/${repair.id}`)}
                  />
                ) : issue.applianceId && !isSolved ? (
                  <AppButton
                    size="sm"
                    label="Start a Repair"
                    accessibilityLabel={`Start a repair: ${issue.symptoms}`}
                    variant="secondary"
                    onPress={() =>
                      vm.navigate(`/repairs/new?issue=${encodeURIComponent(issue.id)}`)
                    }
                  />
                ) : null}
                {vm.canEdit(issue) ? (
                  <>
                    <AppButton
                      size="sm"
                      label="Edit"
                      accessibilityLabel={`Edit issue: ${issue.symptoms}`}
                      variant="ghost"
                      onPress={() => vm.setEditing(issue)}
                    />
                    <AppButton
                      size="sm"
                      label="Delete"
                      accessibilityLabel={`Delete issue: ${issue.symptoms}`}
                      variant="ghost"
                      onPress={() => vm.setDeleting(issue)}
                    />
                  </>
                ) : null}
              </View>
            </AppCard>
          );
        })}
      {vm.editing ? <IssueDialog issue={vm.editing} onClose={() => vm.setEditing(null)} /> : null}
      {vm.deleting ? (
        <ConfirmDialog
          title="Delete this issue?"
          message={`“${vm.deleting.symptoms}” will be removed for good. A repair started from it stays.`}
          confirmLabel="Delete Issue"
          isPending={vm.isPending}
          errorMsg={vm.errorMsg}
          onConfirm={vm.handleDelete}
          onClose={() => vm.setDeleting(null)}
        />
      ) : null}
    </View>
  );
}
