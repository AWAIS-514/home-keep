import React from 'react';

import { PurchasesView as FeaturePurchasesView } from '@homekeep/features';

import { PurchasesWebChrome } from './PurchasesWebChrome';

export function PurchasesView(): React.JSX.Element {
  return (
    <PurchasesWebChrome>
      <FeaturePurchasesView />
    </PurchasesWebChrome>
  );
}
