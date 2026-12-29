import React from 'react';

import { useHomeKeepDataStore } from '@homekeep/shared';

import { PurchaseForm } from './purchase-form.web';
import { usePurchasesWebChrome } from './components/web-chrome';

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
  const { NotFoundView, ReadOnlyView, useHouseholdAccess } = usePurchasesWebChrome();
  const { canEdit } = useHouseholdAccess();
  const purchase = useHomeKeepDataStore((s) => s.purchases.find((p) => p.id === purchaseId));
  if (purchaseId && !purchase) {
    return (
      <NotFoundView
        title="Purchase not found"
        message="It may belong to another household."
        actionLabel="Back to Purchases"
        actionPath="/purchases"
      />
    );
  }
  if (purchase && !canEdit(purchase)) {
    return <ReadOnlyView backPath={`/purchases/${purchase.id}`} />;
  }
  return (
    <PurchaseForm
      key={purchaseId ?? 'new'}
      purchase={purchase}
      inModal={inModal}
      onSaved={onSaved}
      onCancel={onCancel}
    />
  );
}
