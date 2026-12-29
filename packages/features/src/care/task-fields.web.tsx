import React from 'react';

import { useHomeKeepDataStore } from '@homekeep/shared';

import { useCareWebChrome } from './components/web-chrome';
import { CUSTOM_REPEAT, REPEAT_OPTIONS } from './types/task-draft.types';
import type { TaskDraft } from './hooks/use-task-draft';

export function TaskFields({
  form: { draft, setField, currency },
  hideAppliance = false,
}: {
  form: TaskDraft;
  /** For pages that already belong to one appliance. */
  hideAppliance?: boolean;
}): React.JSX.Element {
  const { DateField, SelectField, TextAreaField, TextField } = useCareWebChrome();
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  return (
    <div className="hk-form">
      {!hideAppliance ? (
        <SelectField
          label="Appliance"
          required
          placeholder="Choose an appliance"
          options={appliances.map((a) => ({ value: a.id, label: a.name }))}
          value={draft.applianceId}
          onChange={(applianceId: string) => setField({ applianceId })}
        />
      ) : null}
      <TextField
        label="Task"
        required
        value={draft.title}
        onChange={(title: string) => setField({ title })}
      />
      <DateField
        label="Due date"
        required
        value={draft.dueDate}
        onChange={(dueDate: string) => setField({ dueDate })}
      />
      <SelectField
        label="Repeats"
        options={REPEAT_OPTIONS}
        value={draft.repeat}
        onChange={(repeat: string) => setField({ repeat })}
      />
      {draft.repeat === CUSTOM_REPEAT ? (
        <TextField
          label="Days between rounds"
          required
          inputMode="numeric"
          value={draft.customDays}
          onChange={(customDays: string) => setField({ customDays })}
        />
      ) : null}
      <TextField
        label={`Expected cost (${currency})`}
        inputMode="decimal"
        value={draft.estimate}
        onChange={(estimate: string) => setField({ estimate })}
      />
      <TextAreaField
        label="Description"
        wide
        value={draft.description}
        onChange={(description: string) => setField({ description })}
      />
    </div>
  );
}
