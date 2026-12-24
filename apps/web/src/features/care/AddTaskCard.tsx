import React from 'react';

import { getMaintenanceTemplates, useHomeKeepDataStore } from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { ChoicePills, FormError } from '../../components';
import { showToast } from '../../core/feedback';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { TaskFields } from './TaskFields';
import { useTaskDraft } from './useTaskDraft';

export function AddTaskCard({
  applianceId,
  hideTitle,
  onSaved,
}: {
  /** When set, the task belongs to this appliance and no choice is shown. */
  applianceId?: string;
  hideTitle?: boolean;
  onSaved?: () => void;
}): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const form = useTaskDraft(undefined, applianceId);
  const appliance = useHomeKeepDataStore((s) =>
    s.appliances.find((a) => a.id === form.draft.applianceId),
  );
  const templates = appliance ? getMaintenanceTemplates(appliance) : [];
  const { run, errorMsg, isPending } = useServiceAction();

  const handleAdd = async () => {
    const saved = await run(() => services.maintenance.create(form.toInput()));
    if (!saved) return;
    form.reset();
    showToast('Maintenance task added.');
    onSaved?.();
  };

  return (
    <AppCard style={layout.formCard}>
      {!hideTitle ? <AppText variant="titleSm">Add a maintenance task</AppText> : null}
      <TaskFields form={form} hideAppliance={Boolean(applianceId)} />
      {templates.length ? (
        <div className="hk-form">
          <div className="hk-full">
            <AppText variant="bodyStrong">Suggestions</AppText>
            <ChoicePills
              label="Suggested tasks"
              options={templates.map((t) => ({ value: t.title, label: t.title }))}
              value={form.draft.title}
              onChange={(title) => {
                const template = templates.find((t) => t.title === title);
                if (template) form.applyTemplate(template.title, template.repeatIntervalDays);
              }}
            />
          </div>
          <div className="hk-full">
            <AppText variant="caption" tone="muted">
              General guidance only. Follow the manufacturer’s instructions for your model, and
              leave anything that means opening the appliance to a qualified technician.
            </AppText>
          </div>
        </div>
      ) : null}
      <FormError message={errorMsg} />
      <AppButton label="Add Task" loading={isPending} style={layout.startBtn} onPress={handleAdd} />
    </AppCard>
  );
}
