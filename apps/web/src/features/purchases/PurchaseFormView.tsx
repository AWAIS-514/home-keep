import React from 'react';

import { PurchaseFormView as FeaturePurchaseFormView } from '@homekeep/features';

import { PurchasesWebChrome } from './PurchasesWebChrome';

export function PurchaseFormView({
  purchaseId,
  inModal,
  onSaved,
  onCancel,
}: {
  purchaseId?: string;
  inModal?: boolean;
  onSaved?: () => void;
  onCancel?: () => void;
}): React.JSX.Element {
  return (
    <PurchasesWebChrome>
      <FeaturePurchaseFormView
        purchaseId={purchaseId}
        inModal={inModal}
        onSaved={onSaved}
        onCancel={onCancel}
      />
    </PurchasesWebChrome>
  );
}
