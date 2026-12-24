import React from 'react';

import { useHomeKeepDataStore } from '@homekeep/shared';

import { findDecoderEntries } from '../../pageMeta';
import { DecoderBrandPage } from './DecoderBrandPage';
import { DecoderCodePage } from './DecoderCodePage';
import { DecoderHomePage } from './DecoderHomePage';
import { DecoderNotFound } from './DecoderNotFound';

export function DecoderView({ brand, code }: { brand?: string; code?: string }): React.JSX.Element {
  const errorCodes = useHomeKeepDataStore((s) => s.errorCodes);
  if (!brand) return <DecoderHomePage />;

  const entries = findDecoderEntries(errorCodes, { brand, code });
  if (entries.length === 0) return <DecoderNotFound brand={brand} code={code} />;
  return code ? <DecoderCodePage entries={entries} /> : <DecoderBrandPage entries={entries} />;
}
