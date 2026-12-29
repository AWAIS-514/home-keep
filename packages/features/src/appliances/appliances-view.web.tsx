import React, { useState } from 'react';
import { View } from 'react-native';

import type { ApplianceStatus } from '@homekeep/shared';
import { AppButton, AppCard, SegmentedToggle, usePalette } from '@homekeep/ui';

import { ApplianceCard } from './appliance-card.web';
import { ApplianceFormView } from './appliance-form-view.web';
import { STATUS_OPTIONS } from './appliance-options';
import { ApplianceTable } from './appliance-table.web';
import { useAppliancesWebChrome } from './components/web-chrome';
import { type ApplianceDisplay, useAppliancesView } from './use-appliances-view';

const DISPLAY_OPTIONS: readonly { value: ApplianceDisplay; label: string }[] = [
  { value: 'table', label: 'Table' },
  { value: 'cards', label: 'Cards' },
];

export function AppliancesView(): React.JSX.Element {
  const { Dialog, PageHeader, SelectField, StateMessage, TextField, createLayoutStyles } =
    useAppliancesWebChrome();
  const layout = createLayoutStyles(usePalette());
  const vm = useAppliancesView();
  const [showAddModal, setShowAddModal] = useState(false);
  const addAppliance = () => setShowAddModal(true);

  return (
    <View style={layout.section}>
      <PageHeader eyebrow="Inventory" title="Appliances">
        {vm.hasAppliances ? (
          <SegmentedToggle options={DISPLAY_OPTIONS} value={vm.display} onChange={vm.setDisplay} />
        ) : null}
        <AppButton label="Add Appliance" onPress={addAppliance} />
      </PageHeader>
      {!vm.hasAppliances ? (
        <StateMessage
          title="No appliances yet"
          message="Add one here, or create it while saving a purchase."
          actionLabel="Add Your First Appliance"
          onAction={addAppliance}
        />
      ) : (
        <>
          <AppCard>
            <div className="hk-form">
              <TextField
                label="Search appliances"
                type="search"
                hint="Name, brand, model or serial number"
                value={vm.query}
                onChange={vm.setQuery}
              />
              <SelectField
                label="Room"
                placeholder="All rooms"
                options={vm.rooms.map((room) => ({ value: room, label: room }))}
                value={vm.room}
                onChange={vm.setRoom}
              />
              <SelectField
                label="Status"
                placeholder="Any status"
                options={STATUS_OPTIONS}
                value={vm.status}
                onChange={(status: string) => vm.setStatus(status as '' | ApplianceStatus)}
              />
            </div>
          </AppCard>
          {vm.visible.length ? (
            vm.display === 'table' ? (
              <ApplianceTable appliances={vm.visible} />
            ) : (
              <div className="hk-cards">
                {vm.visible.map((appliance) => (
                  <ApplianceCard key={appliance.id} appliance={appliance} />
                ))}
              </div>
            )
          ) : (
            <StateMessage
              title="No matching appliances"
              message="Try another word, room or status."
            />
          )}
        </>
      )}
      {showAddModal ? (
        <Dialog title="Add Appliance" onClose={() => setShowAddModal(false)}>
          <ApplianceFormView
            inModal
            onSaved={() => setShowAddModal(false)}
            onCancel={() => setShowAddModal(false)}
          />
        </Dialog>
      ) : null}
    </View>
  );
}
