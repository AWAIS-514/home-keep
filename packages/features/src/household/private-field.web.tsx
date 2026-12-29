import React from 'react';

import { useHouseholdAccess } from './hooks/use-household-access';
import { useHouseholdWebChrome } from './components/web-chrome';

/** Choice on forms for new records. Not shown while nobody else is in the household. */
export function PrivateField({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (isPrivate: boolean) => void;
}): React.JSX.Element | null {
  const { CheckboxField } = useHouseholdWebChrome();
  const { hasOthers } = useHouseholdAccess();
  if (!hasOthers) return null;
  return <CheckboxField label="Only I can see this" checked={checked} onChange={onChange} />;
}
