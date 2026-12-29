import React from 'react';

import { DocumentsWebChromeContext } from './documents-web-chrome-context';
import type { DocumentsWebChromeProviderProps } from './types';

export function DocumentsWebChromeProvider({
  value,
  children,
}: DocumentsWebChromeProviderProps): React.JSX.Element {
  return (
    <DocumentsWebChromeContext.Provider value={value}>{children}</DocumentsWebChromeContext.Provider>
  );
}
