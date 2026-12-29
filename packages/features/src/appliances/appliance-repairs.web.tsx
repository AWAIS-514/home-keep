import React from 'react';

import { type Appliance, useHomeKeepDataStore } from '@homekeep/shared';
import { AppButton, usePalette } from '@homekeep/ui';

import { ApplianceEmptyNote } from './appliance-empty-note.web';
import { useAppliancesWebChrome } from './components/web-chrome';

export function ApplianceRepairs({ appliance }: { appliance: Appliance }): React.JSX.Element {
  const { RepairList, createLayoutStyles, useNavigation } = useAppliancesWebChrome();
  const layout = createLayoutStyles(usePalette());
  const { navigate } = useNavigation();
  const allRepairs = useHomeKeepDataStore((s) => s.repairs);
  const repairs = allRepairs.filter((repair) => repair.applianceId === appliance.id);
  return (
    <>
      {repairs.length ? (
        <RepairList repairs={repairs} />
      ) : (
        <ApplianceEmptyNote>No repairs recorded.</ApplianceEmptyNote>
      )}
      <AppButton
        label="Add Repair"
        style={layout.startBtn}
        onPress={() => navigate(`/repairs/new?appliance=${encodeURIComponent(appliance.id)}`)}
      />
    </>
  );
}
