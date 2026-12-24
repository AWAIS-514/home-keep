import React from 'react';

import { useHomeKeepDataStore } from '@homekeep/shared';

import { DateField, SelectField, TextAreaField, TextField } from '../../components';
import { CUSTOM_REPEAT, REPEAT_OPTIONS, type TaskDraft } from './useTaskDraft';

export function TaskFields({
  form: { draft, setField, currency },
  hideAppliance = false,
}: {
  form: TaskDraft;
  /** For pages that already belong to one appliance. */
  hideAppliance?: boolean;
}): React.JSX.Element {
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
          onChange={(applianceId) => setField({ applianceId })}
        />
      ) : null}
      <TextField
        label="Task"
        required
        value={draft.title}
        onChange={(title) => setField({ title })}
      />
      <DateField
        label="Due date"
        required
        value={draft.dueDate}
        onChange={(dueDate) => setField({ dueDate })}
      />
      <SelectField
        label="Repeats"
        options={REPEAT_OPTIONS}
        value={draft.repeat}
        onChange={(repeat) => setField({ repeat })}
      />
      {draft.repeat === CUSTOM_REPEAT ? (
        <TextField
          label="Days between rounds"
          required
          inputMode="numeric"
          value={draft.customDays}
          onChange={(customDays) => setField({ customDays })}
        />
      ) : null}
      <TextField
        label={`Expected cost (${currency})`}
        inputMode="decimal"
        value={draft.estimate}
        onChange={(estimate) => setField({ estimate })}
      />
      <TextAreaField
        label="Description"
        wide
        value={draft.description}
        onChange={(description) => setField({ description })}
      />
    </div>
  );
}
