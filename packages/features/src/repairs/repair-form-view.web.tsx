import React from 'react';

import { useHomeKeepDataStore } from '@homekeep/shared';

import { RepairForm } from './repair-form.web';
import { RepairNotFound } from './repair-not-found.web';
import { useRepairsWebChrome } from './components/web-chrome';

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
  const { ReadOnlyView, useHouseholdAccess } = useRepairsWebChrome();
  const { canEdit } = useHouseholdAccess();
  const repair = useHomeKeepDataStore((s) => s.repairs.find((r) => r.id === repairId));
  if (repairId && !repair) return <RepairNotFound />;
  if (repair && !canEdit(repair)) return <ReadOnlyView backPath={`/repairs/${repair.id}`} />;
  return (
    <RepairForm
      key={repairId ?? 'new'}
      repair={repair}
      inModal={inModal}
      onSaved={onSaved}
      onCancel={onCancel}
    />
  );
}
