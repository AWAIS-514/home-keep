import React from 'react';

import { CheckboxField } from '../../components';
import { useHouseholdAccess } from './useHouseholdAccess';

/** Choice on forms for new records. Not shown while nobody else is in the household. */
export function PrivateField({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (isPrivate: boolean) => void;
}): React.JSX.Element | null {
  const { hasOthers } = useHouseholdAccess();
  if (!hasOthers) return null;
  return <CheckboxField label="Only I can see this" checked={checked} onChange={onChange} />;
}
