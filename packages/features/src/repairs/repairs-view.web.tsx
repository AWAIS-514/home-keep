import React from 'react';
import { View } from 'react-native';

import { AppButton, AppText, usePalette } from '@homekeep/ui';

import { IssueDialog } from './issue-dialog.web';
import { IssueList } from './issue-list.web';
import { RepairFormView } from './repair-form-view.web';
import { RepairList } from './repair-list.web';
import type { RepairStateFilter } from './types/repair-list.types';
import { useRepairsWebChrome } from './components/web-chrome';
import { useRepairsView } from './use-repairs-view';

const STATE_OPTIONS = [
  { value: 'all', label: 'Open and finished' },
  { value: 'open', label: 'Open' },
  { value: 'done', label: 'Finished' },
];

export function RepairsView(): React.JSX.Element {
  const {
    ChoicePills,
    Dialog,
    PageHeader,
    SelectField,
    StateMessage,
    createLayoutStyles,
  } = useRepairsWebChrome();
  const layout = createLayoutStyles(usePalette());
  const vm = useRepairsView();

  const renderEmpty = () => {
    if (vm.total > 0) {
      return (
        <AppText variant="body" tone="muted">
          Nothing matches this filter.
        </AppText>
      );
    }
    if (vm.showsIssues) {
      return (
        <StateMessage
          title="No issues recorded"
          message="Note a problem here while you look into it. It does not need an appliance profile."
          actionLabel="Report Your First Issue"
          onAction={() => vm.setIsReporting(true)}
        />
      );
    }
    return vm.appliances.length ? (
      <StateMessage
        title="No repairs recorded"
        message="Keep who came, what was wrong and what it cost, together with the invoice."
        actionLabel="Add Your First Repair"
        onAction={() => vm.setIsAddingRepair(true)}
      />
    ) : (
      <StateMessage
        title="Add an appliance first"
        message="Repairs belong to an appliance."
        actionLabel="Add Appliance"
        onAction={() => vm.navigate('/appliances/new')}
      />
    );
  };

  return (
    <View style={layout.section}>
      <PageHeader eyebrow="Service log" title="Repairs & Issues">
        {vm.appliances.length ? (
          <AppButton label="Add Repair" onPress={() => vm.setIsAddingRepair(true)} />
        ) : null}
        <AppButton label="Report Issue" variant="secondary" onPress={() => vm.setIsReporting(true)} />
      </PageHeader>
      <div className="hk-toolbar">
        <ChoicePills
          label="Record type"
          options={[
            { value: 'repairs', label: `Repairs (${vm.repairs.length})` },
            { value: 'issues', label: `Issues (${vm.issues.length})` },
          ]}
          value={vm.showsIssues ? 'issues' : 'repairs'}
          onChange={(view: string) =>
            vm.navigate(view === 'issues' ? vm.issuesPath : '/repairs', { replace: true })
          }
        />
        {vm.total > 0 ? (
          <div className="hk-field-narrow">
            <SelectField
              label="Show"
              options={STATE_OPTIONS}
              value={vm.state}
              onChange={(value: string) => vm.setState(value as RepairStateFilter)}
            />
          </div>
        ) : null}
      </div>
      {vm.visible === 0 ? (
        renderEmpty()
      ) : vm.showsIssues ? (
        <IssueList issues={vm.visibleIssues} showAppliance />
      ) : (
        <RepairList repairs={vm.visibleRepairs} showAppliance />
      )}
      {vm.isReporting ? <IssueDialog onClose={() => vm.setIsReporting(false)} /> : null}
      {vm.isAddingRepair ? (
        <Dialog title="Add Repair" onClose={() => vm.setIsAddingRepair(false)}>
          <RepairFormView
            inModal
            onSaved={() => vm.setIsAddingRepair(false)}
            onCancel={() => vm.setIsAddingRepair(false)}
          />
        </Dialog>
      ) : null}
    </View>
  );
}
