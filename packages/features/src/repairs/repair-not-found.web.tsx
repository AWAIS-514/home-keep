import React from 'react';

import { useRepairsWebChrome } from './components/web-chrome';

export function RepairNotFound(): React.JSX.Element {
  const { NotFoundView } = useRepairsWebChrome();
  return (
    <NotFoundView
      title="Repair not found"
      message="It may have been deleted, or it belongs to another household."
      actionLabel="Back to Repairs"
      actionPath="/repairs"
    />
  );
}
