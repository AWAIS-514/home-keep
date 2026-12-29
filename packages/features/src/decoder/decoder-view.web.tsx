import React from 'react';

import { findDecoderEntries, useHomeKeepDataStore } from '@homekeep/shared';
import { DecoderBrandPage } from './decoder-brand-page.web';
import { DecoderCodePage } from './decoder-code-page.web';
import { DecoderHomePage } from './decoder-home-page.web';
import { DecoderNotFound } from './decoder-not-found.web';

export function DecoderView({ brand, code }: { brand?: string; code?: string }): React.JSX.Element {
  const errorCodes = useHomeKeepDataStore((s) => s.errorCodes);
  if (!brand) return <DecoderHomePage />;

  const entries = findDecoderEntries(errorCodes, { brand, code });
  if (entries.length === 0) return <DecoderNotFound brand={brand} code={code} />;
  return code ? <DecoderCodePage entries={entries} /> : <DecoderBrandPage entries={entries} />;
}
