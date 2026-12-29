import { useContext } from 'react';

import { DocumentsWebChromeContext } from './documents-web-chrome-context';
import type { DocumentsWebChrome } from './types';

export function useDocumentsWebChrome(): DocumentsWebChrome {
  const value = useContext(DocumentsWebChromeContext);
  if (!value) throw new Error('DocumentsWebChromeProvider is required');
  return value;
}
