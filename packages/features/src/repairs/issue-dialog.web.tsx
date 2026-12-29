import React from 'react';
import { View } from 'react-native';

import { getTodayIso, type Issue } from '@homekeep/shared';
import { AppButton, usePalette } from '@homekeep/ui';

import { useRepairsWebChrome } from './components/web-chrome';
import { useIssueDialog } from './hooks/use-issue-dialog';

export function IssueDialog({
  issue,
  applianceId = '',
  onClose,
}: {
  /** Left out for a new issue. */
  issue?: Issue;
  applianceId?: string;
  onClose: () => void;
}): React.JSX.Element {
  const {
    ChoicePills,
    DateField,
    Dialog,
    FormError,
    SelectField,
    TextAreaField,
    TextField,
    createLayoutStyles,
  } = useRepairsWebChrome();
  const layout = createLayoutStyles(usePalette());
  const vm = useIssueDialog(issue, applianceId, onClose);
  const { draft, setField } = vm;

  return (
    <Dialog title={issue ? 'Edit issue' : 'Report an issue'} onClose={onClose}>
      <TextAreaField
        label="Symptoms"
        required
        hint="What you see, hear or smell"
        value={draft.symptoms}
        onChange={(symptoms: string) => setField({ symptoms })}
      />
      <SelectField
        label="Appliance"
        placeholder="Not linked, keep as a temporary record"
        options={vm.appliances.map((a) => ({ value: a.id, label: a.name }))}
        value={draft.applianceId}
        onChange={(id: string) => setField({ applianceId: id })}
      />
      <TextField
        label="Error code"
        placeholder="E24"
        value={draft.errorCode}
        onChange={(errorCode: string) => setField({ errorCode })}
      />
      <DateField
        label="Date reported"
        required
        max={getTodayIso()}
        value={draft.reportedDate}
        onChange={(reportedDate: string) => setField({ reportedDate })}
      />
      <TextAreaField
        label="What have you tried?"
        value={draft.troubleshootingAttempted}
        onChange={(troubleshootingAttempted: string) => setField({ troubleshootingAttempted })}
      />
      <ChoicePills
        label="Is it solved?"
        options={[
          { value: 'open', label: 'Still a problem' },
          { value: 'resolved', label: 'Solved' },
        ]}
        value={draft.status}
        onChange={(status: string) => setField({ status: status as Issue['status'] })}
      />
      <TextAreaField
        label="Outcome"
        hint="What fixed it, or why it was left"
        value={draft.outcome}
        onChange={(outcome: string) => setField({ outcome })}
      />
      <FormError message={vm.errorMsg} />
      <View style={layout.linkRow}>
        <AppButton label="Save Issue" loading={vm.isPending} onPress={vm.handleSave} />
        <AppButton label="Cancel" variant="secondary" onPress={onClose} />
      </View>
    </Dialog>
  );
}
