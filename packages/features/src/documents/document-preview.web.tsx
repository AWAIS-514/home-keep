import React from 'react';

import type { DocumentItem } from '@homekeep/shared';
import { AppButton, AppText } from '@homekeep/ui';

import { useDocumentsWebChrome } from './components/web-chrome';

export function DocumentPreview({
  document,
  onClose,
}: {
  document: DocumentItem;
  onClose: () => void;
}): React.JSX.Element {
  const { Dialog, services, useStoredFile } = useDocumentsWebChrome();
  const { url, errorMsg } = useStoredFile(document.fileId, () =>
    services.documents.open(document.id),
  );
  const isPdf = document.mimeType === 'application/pdf';

  return (
    <Dialog title={document.title} onClose={onClose}>
      {errorMsg ? (
        <AppText variant="bodyStrong" tone="danger" accessibilityRole="alert">
          {errorMsg}
        </AppText>
      ) : !url ? (
        <AppText variant="body" tone="muted">
          Opening file…
        </AppText>
      ) : isPdf ? (
        <iframe
          src={url}
          title={document.title}
          style={{ width: '100%', height: '60vh', border: 0 }}
        />
      ) : (
        <img
          src={url}
          alt={document.title}
          style={{ width: '100%', maxHeight: '60vh', objectFit: 'contain' }}
        />
      )}
      <AppButton label="Close" variant="secondary" onPress={onClose} />
    </Dialog>
  );
}
