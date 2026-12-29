import React from 'react';

import { useHouseholdWebChrome } from './components/web-chrome';

/** Shown when someone opens the edit page of a record they may only look at. */
export function ReadOnlyView({ backPath }: { backPath: string }): React.JSX.Element {
  const { NotFoundView } = useHouseholdWebChrome();
  return (
    <NotFoundView
      title="You can only view this"
      message="Someone else in your household added it. Ask the household owner if you need to change it."
      actionLabel="Go Back"
      actionPath={backPath}
    />
  );
}
