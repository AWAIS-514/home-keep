import React from 'react';

import { AddTaskCard as FeatureAddTaskCard } from '@homekeep/features';

import { CareWebChrome } from './CareWebChrome';

export function AddTaskCard({
  applianceId,
  hideTitle,
  onSaved,
}: {
  applianceId?: string;
  hideTitle?: boolean;
  onSaved?: () => void;
}): React.JSX.Element {
  return (
    <CareWebChrome>
      <FeatureAddTaskCard applianceId={applianceId} hideTitle={hideTitle} onSaved={onSaved} />
    </CareWebChrome>
  );
}
