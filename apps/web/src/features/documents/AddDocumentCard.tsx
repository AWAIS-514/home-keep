import React from 'react';

import { AddDocumentCard as FeatureAddDocumentCard } from '@homekeep/features';

import { DocumentsWebChrome } from './DocumentsWebChrome';

export function AddDocumentCard({
  applianceId,
  purchaseId,
  repairId,
  hideTitle,
  onSaved,
}: {
  applianceId?: string;
  purchaseId?: string;
  repairId?: string;
  hideTitle?: boolean;
  onSaved?: () => void;
}): React.JSX.Element {
  return (
    <DocumentsWebChrome>
      <FeatureAddDocumentCard
        applianceId={applianceId}
        purchaseId={purchaseId}
        repairId={repairId}
        hideTitle={hideTitle}
        onSaved={onSaved}
      />
    </DocumentsWebChrome>
  );
}
