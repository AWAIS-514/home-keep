import React from 'react';

import { DocumentsView as FeatureDocumentsView } from '@homekeep/features';

import { DocumentsWebChrome } from './DocumentsWebChrome';

export function DocumentsView(): React.JSX.Element {
  return (
    <DocumentsWebChrome>
      <FeatureDocumentsView />
    </DocumentsWebChrome>
  );
}
