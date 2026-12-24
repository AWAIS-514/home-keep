import React, { useState } from 'react';
import { View } from 'react-native';

import { isOpenRepair, useHomeKeepDataStore } from '@homekeep/shared';
import { AppButton, AppText, usePalette } from '@homekeep/ui';

import { ChoicePills, Dialog, PageHeader, SelectField, StateMessage } from '../../components';
import { useNavigation } from '../../core/navigation';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { IssueDialog } from './IssueDialog';
import { IssueList } from './IssueList';
import { RepairFormView } from './RepairFormView';
import { RepairList } from './RepairList';
import { ISSUES_PATH } from './repairOptions';

type StateFilter = 'all' | 'open' | 'done';

const STATE_OPTIONS = [
  { value: 'all', label: 'Open and finished' },
  { value: 'open', label: 'Open' },
  { value: 'done', label: 'Finished' },
];

export function RepairsView(): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { navigate, query } = useNavigation();
  const { appliances, repairs, issues } = useHomeKeepDataStore();
  const [state, setState] = useState<StateFilter>('all');
  const [isReporting, setIsReporting] = useState(false);
  const [isAddingRepair, setIsAddingRepair] = useState(false);
  const showsIssues = query.get('view') === 'issues';

  const matches = (isOpen: boolean) => state === 'all' || isOpen === (state === 'open');
  const visibleRepairs = repairs.filter((r) => matches(isOpenRepair(r)));
  const visibleIssues = issues.filter((i) => matches(i.status === 'open'));
  const total = showsIssues ? issues.length : repairs.length;
  const visible = showsIssues ? visibleIssues.length : visibleRepairs.length;

  const renderEmpty = () => {
    if (total > 0) {
      return (
        <AppText variant="body" tone="muted">
          Nothing matches this filter.
        </AppText>
      );
    }
    if (showsIssues) {
      return (
        <StateMessage
          title="No issues recorded"
          message="Note a problem here while you look into it. It does not need an appliance profile."
          actionLabel="Report Your First Issue"
          onAction={() => setIsReporting(true)}
        />
      );
    }
    return appliances.length ? (
      <StateMessage
        title="No repairs recorded"
        message="Keep who came, what was wrong and what it cost, together with the invoice."
        actionLabel="Add Your First Repair"
        onAction={() => setIsAddingRepair(true)}
      />
    ) : (
      <StateMessage
        title="Add an appliance first"
        message="Repairs belong to an appliance."
        actionLabel="Add Appliance"
        onAction={() => navigate('/appliances/new')}
      />
    );
  };

  return (
    <View style={layout.section}>
      <PageHeader eyebrow="Service log" title="Repairs & Issues">
        {appliances.length ? (
          <AppButton label="Add Repair" onPress={() => setIsAddingRepair(true)} />
        ) : null}
        <AppButton label="Report Issue" variant="secondary" onPress={() => setIsReporting(true)} />
      </PageHeader>
      <div className="hk-toolbar">
        <ChoicePills
          label="Record type"
          options={[
            { value: 'repairs', label: `Repairs (${repairs.length})` },
            { value: 'issues', label: `Issues (${issues.length})` },
          ]}
          value={showsIssues ? 'issues' : 'repairs'}
          onChange={(view) =>
            navigate(view === 'issues' ? ISSUES_PATH : '/repairs', { replace: true })
          }
        />
        {total > 0 ? (
          <div className="hk-field-narrow">
            <SelectField
              label="Show"
              options={STATE_OPTIONS}
              value={state}
              onChange={(value) => setState(value as StateFilter)}
            />
          </div>
        ) : null}
      </div>
      {visible === 0 ? (
        renderEmpty()
      ) : showsIssues ? (
        <IssueList issues={visibleIssues} showAppliance />
      ) : (
        <RepairList repairs={visibleRepairs} showAppliance />
      )}
      {isReporting ? <IssueDialog onClose={() => setIsReporting(false)} /> : null}
      {isAddingRepair ? (
        <Dialog title="Add Repair" onClose={() => setIsAddingRepair(false)}>
          <RepairFormView
            inModal
            onSaved={() => setIsAddingRepair(false)}
            onCancel={() => setIsAddingRepair(false)}
          />
        </Dialog>
      ) : null}
    </View>
  );
}
