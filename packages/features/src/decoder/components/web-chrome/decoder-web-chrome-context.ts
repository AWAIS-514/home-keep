import { createContext } from 'react';

import type { DecoderWebChrome } from './types';

export const DecoderWebChromeContext = createContext<DecoderWebChrome | null>(null);
