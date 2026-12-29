import React from 'react';

import { PurchaseDetailView as FeaturePurchaseDetailView } from '@homekeep/features';

import { PurchasesWebChrome } from './PurchasesWebChrome';

export function PurchaseDetailView({ purchaseId }: { purchaseId?: string }): React.JSX.Element {
  return (
    <PurchasesWebChrome>
      <FeaturePurchaseDetailView purchaseId={purchaseId} />
    </PurchasesWebChrome>
  );
}
