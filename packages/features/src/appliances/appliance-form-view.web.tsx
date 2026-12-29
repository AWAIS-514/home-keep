import React from 'react';

import { useHomeKeepDataStore } from '@homekeep/shared';

import { ApplianceForm } from './appliance-form.web';
import { useAppliancesWebChrome } from './components/web-chrome';

export function ApplianceFormView({
  applianceId,
  inModal,
  onSaved,
  onCancel,
}: {
  applianceId?: string;
  inModal?: boolean;
  onSaved?: () => void;
  onCancel?: () => void;
}): React.JSX.Element {
  const { NotFoundView, ReadOnlyView, useHouseholdAccess } = useAppliancesWebChrome();
  const { canEdit } = useHouseholdAccess();
  const appliance = useHomeKeepDataStore((s) => s.appliances.find((a) => a.id === applianceId));
  if (applianceId && !appliance) {
    return (
      <NotFoundView
        title="Appliance not found"
        message="It may belong to another household."
        actionLabel="Back to Appliances"
        actionPath="/appliances"
      />
    );
  }
  if (appliance && !canEdit(appliance)) {
    return <ReadOnlyView backPath={`/appliances/${appliance.id}`} />;
  }
  return (
    <ApplianceForm
      key={applianceId ?? 'new'}
      appliance={appliance}
      inModal={inModal}
      onSaved={onSaved}
      onCancel={onCancel}
    />
  );
}
