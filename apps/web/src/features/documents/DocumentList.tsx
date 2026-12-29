import React from 'react';

import { DocumentList as FeatureDocumentList } from '@homekeep/features';
import type { DocumentItem } from '@homekeep/shared';

import { DocumentsWebChrome } from './DocumentsWebChrome';

export function DocumentList({
  documents,
  showLinks,
}: {
  documents: readonly DocumentItem[];
  showLinks?: boolean;
}): React.JSX.Element {
  return (
    <DocumentsWebChrome>
      <FeatureDocumentList documents={documents} showLinks={showLinks} />
    </DocumentsWebChrome>
  );
}
