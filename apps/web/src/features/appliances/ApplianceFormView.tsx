import React from 'react';

import { ApplianceFormView as FeatureApplianceFormView } from '@homekeep/features';

import { AppliancesWebChrome } from './AppliancesWebChrome';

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
  return (
    <AppliancesWebChrome>
      <FeatureApplianceFormView
        applianceId={applianceId}
        inModal={inModal}
        onSaved={onSaved}
        onCancel={onCancel}
      />
    </AppliancesWebChrome>
  );
}
