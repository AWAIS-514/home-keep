import { createContext } from 'react';

import type { DocumentsWebChrome } from './types';

export const DocumentsWebChromeContext = createContext<DocumentsWebChrome | null>(null);
