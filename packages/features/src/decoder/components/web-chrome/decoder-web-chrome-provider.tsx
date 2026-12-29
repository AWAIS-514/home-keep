import React from 'react';

import { DecoderWebChromeContext } from './decoder-web-chrome-context';
import type { DecoderWebChromeProviderProps } from './types';

export function DecoderWebChromeProvider({
  value,
  children,
}: DecoderWebChromeProviderProps): React.JSX.Element {
  return (
    <DecoderWebChromeContext.Provider value={value}>{children}</DecoderWebChromeContext.Provider>
  );
}
