import React, { useState } from 'react';
import { View } from 'react-native';

import { getTodayIso, type Issue, useHomeKeepDataStore } from '@homekeep/shared';
import { AppButton, usePalette } from '@homekeep/ui';

import {
  ChoicePills,
  DateField,
  Dialog,
  FormError,
  SelectField,
  TextAreaField,
  TextField,
} from '../../components';
import { showToast } from '../../core/feedback';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';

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
  const layout = createWebLayoutStyles(usePalette());
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const { run, errorMsg, isPending } = useServiceAction();
  const [draft, setDraft] = useState(() => ({
    applianceId: issue ? (issue.applianceId ?? '') : applianceId,
    symptoms: issue?.symptoms ?? '',
    errorCode: issue?.errorCode ?? '',
    reportedDate: issue?.reportedDate ?? getTodayIso(),
    troubleshootingAttempted: issue?.troubleshootingAttempted ?? '',
    status: issue?.status ?? ('open' as Issue['status']),
    outcome: issue?.outcome ?? '',
  }));
  const setField = (patch: Partial<typeof draft>) =>
    setDraft((current) => ({ ...current, ...patch }));

  const handleSave = async () => {
    const input = { ...draft, applianceId: draft.applianceId || undefined };
    const saved = await run(() =>
      issue ? services.issues.update(issue.id, input) : services.issues.create(input),
    );
    if (!saved) return;
    showToast('Issue saved.');
    onClose();
  };

  return (
    <Dialog title={issue ? 'Edit issue' : 'Report an issue'} onClose={onClose}>
      <TextAreaField
        label="Symptoms"
        required
        hint="What you see, hear or smell"
        value={draft.symptoms}
        onChange={(symptoms) => setField({ symptoms })}
      />
      <SelectField
        label="Appliance"
        placeholder="Not linked, keep as a temporary record"
        options={appliances.map((a) => ({ value: a.id, label: a.name }))}
        value={draft.applianceId}
        onChange={(id) => setField({ applianceId: id })}
      />
      <TextField
        label="Error code"
        placeholder="E24"
        value={draft.errorCode}
        onChange={(errorCode) => setField({ errorCode })}
      />
      <DateField
        label="Date reported"
        required
        max={getTodayIso()}
        value={draft.reportedDate}
        onChange={(reportedDate) => setField({ reportedDate })}
      />
      <TextAreaField
        label="What have you tried?"
        value={draft.troubleshootingAttempted}
        onChange={(troubleshootingAttempted) => setField({ troubleshootingAttempted })}
      />
      <ChoicePills
        label="Is it solved?"
        options={[
          { value: 'open', label: 'Still a problem' },
          { value: 'resolved', label: 'Solved' },
        ]}
        value={draft.status}
        onChange={(status) => setField({ status: status as Issue['status'] })}
      />
      <TextAreaField
        label="Outcome"
        hint="What fixed it, or why it was left"
        value={draft.outcome}
        onChange={(outcome) => setField({ outcome })}
      />
      <FormError message={errorMsg} />
      <View style={layout.linkRow}>
        <AppButton label="Save Issue" loading={isPending} onPress={handleSave} />
        <AppButton label="Cancel" variant="secondary" onPress={onClose} />
      </View>
    </Dialog>
  );
}
