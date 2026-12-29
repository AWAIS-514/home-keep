import React from 'react';
import { View } from 'react-native';

import { AppButton, AppText, usePalette } from '@homekeep/ui';

import { AddTaskCard } from './add-task-card.web';
import { useCareWebChrome } from './components/web-chrome';
import { TaskList } from './task-list.web';
import { useCareView } from './use-care-view';

export function CareView(): React.JSX.Element {
  const { ChoicePills, Dialog, PageHeader, SelectField, StateMessage, createLayoutStyles } =
    useCareWebChrome();
  const layout = createLayoutStyles(usePalette());
  const {
    appliances,
    applianceId,
    setApplianceId,
    showAddModal,
    setShowAddModal,
    showsHistory,
    open,
    finished,
    visible,
    navigate,
  } = useCareView();

  return (
    <View style={layout.section}>
      <PageHeader eyebrow="Preventive care" title="Care & Maintenance">
        {appliances.length > 0 ? (
          <AppButton label="+ Add Task" onPress={() => setShowAddModal(true)} />
        ) : null}
      </PageHeader>
      {appliances.length === 0 ? (
        <StateMessage
          title="Add an appliance first"
          message="Maintenance tasks belong to an appliance."
          actionLabel="Go to Appliances"
          onAction={() => navigate('/appliances')}
        />
      ) : (
        <>
          <div className="hk-toolbar">
            <ChoicePills
              label="Tasks to show"
              options={[
                { value: 'schedule', label: `Schedule (${open.length})` },
                { value: 'history', label: `History (${finished.length})` },
              ]}
              value={showsHistory ? 'history' : 'schedule'}
              onChange={(view: string) =>
                navigate(view === 'history' ? '/care?view=history' : '/care', { replace: true })
              }
            />
            {appliances.length > 1 ? (
              <div className="hk-field-narrow">
                <SelectField
                  label="Show tasks for"
                  placeholder="All appliances"
                  options={appliances.map((a) => ({ value: a.id, label: a.name }))}
                  value={applianceId}
                  onChange={setApplianceId}
                />
              </div>
            ) : null}
          </div>
          {visible.length ? (
            <TaskList tasks={visible} showAppliance />
          ) : (
            <AppText variant="body" tone="muted">
              {showsHistory ? 'No finished tasks yet.' : 'Nothing is planned.'}
            </AppText>
          )}
        </>
      )}
      {showAddModal ? (
        <Dialog title="Add Maintenance Task" onClose={() => setShowAddModal(false)}>
          <AddTaskCard hideTitle onSaved={() => setShowAddModal(false)} />
        </Dialog>
      ) : null}
    </View>
  );
}
