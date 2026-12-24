import React, { useState } from 'react';
import { View } from 'react-native';

import { isOpenTask, useHomeKeepDataStore } from '@homekeep/shared';
import { AppButton, AppText, usePalette } from '@homekeep/ui';

import { ChoicePills, Dialog, PageHeader, SelectField, StateMessage } from '../../components';
import { useNavigation } from '../../core/navigation';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { AddTaskCard } from './AddTaskCard';
import { TaskList } from './TaskList';

export function CareView(): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { navigate, query } = useNavigation();
  const { appliances, maintenance } = useHomeKeepDataStore();
  const [applianceId, setApplianceId] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const showsHistory = query.get('view') === 'history';

  const tasks = maintenance.filter((t) => !applianceId || t.applianceId === applianceId);
  const open = tasks.filter(isOpenTask);
  const finished = tasks.filter((task) => !isOpenTask(task));
  const visible = showsHistory ? finished : open;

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
              onChange={(view) =>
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
