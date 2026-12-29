import React from 'react';

import { SharingControls as FeatureSharingControls } from '@homekeep/features';
import type { OwnedRecord, SharableKind } from '@homekeep/shared';

import { HouseholdWebChrome } from '../household/HouseholdWebChrome';

export function SharingControls({
  kind,
  record,
  name,
}: {
  kind: SharableKind;
  record: OwnedRecord & { id: string };
  name: string;
}): React.JSX.Element | null {
  return (
    <HouseholdWebChrome>
      <FeatureSharingControls kind={kind} record={record} name={name} />
    </HouseholdWebChrome>
  );
}
