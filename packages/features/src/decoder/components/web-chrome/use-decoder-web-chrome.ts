import { useContext } from 'react';

import { DecoderWebChromeContext } from './decoder-web-chrome-context';
import type { DecoderWebChrome } from './types';

export function useDecoderWebChrome(): DecoderWebChrome {
  const value = useContext(DecoderWebChromeContext);
  if (!value) throw new Error('DecoderWebChromeProvider is required');
  return value;
}
