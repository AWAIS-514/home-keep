import React from 'react';

import { RepairFormView as FeatureRepairFormView } from '@homekeep/features';

import { RepairsWebChrome } from './RepairsWebChrome';

export function RepairFormView({
  repairId,
  inModal,
  onSaved,
  onCancel,
}: {
  repairId?: string;
  inModal?: boolean;
  onSaved?: () => void;
  onCancel?: () => void;
}): React.JSX.Element {
  return (
    <RepairsWebChrome>
      <FeatureRepairFormView
        repairId={repairId}
        inModal={inModal}
        onSaved={onSaved}
        onCancel={onCancel}
      />
    </RepairsWebChrome>
  );
}
