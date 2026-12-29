import React from 'react';

import { PrivateField as FeaturePrivateField } from '@homekeep/features';

import { HouseholdWebChrome } from '../household/HouseholdWebChrome';

export function PrivateField({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (isPrivate: boolean) => void;
}): React.JSX.Element | null {
  return (
    <HouseholdWebChrome>
      <FeaturePrivateField checked={checked} onChange={onChange} />
    </HouseholdWebChrome>
  );
}
