import React from 'react';

import type { ErrorCodeResult } from '@homekeep/shared';
import { AppCard, AppText, usePalette } from '@homekeep/ui';

import { buildDecoderPath } from '@homekeep/navigation';

import { useDecoderWebChrome } from './components/web-chrome';

export function SampleNotice(): React.JSX.Element {
  return (
    <AppCard variant="copperSoft">
      <AppText variant="bodyStrong" tone="copper">
        Sample content, not verified. Do not rely on it for a real fault; use your manufacturer’s
        manual.
      </AppText>
    </AppCard>
  );
}

export function DecoderBreadcrumbs({
  trail,
  current,
}: {
  trail: readonly { label: string; to: string }[];
  current: string;
}): React.JSX.Element {
  const palette = usePalette();
  const { WebLink } = useDecoderWebChrome();
  return (
    <nav aria-label="Breadcrumb">
      <ol className="hk-breadcrumbs" style={{ color: palette.muted }}>
        {trail.map((item) => (
          <li key={item.to}>
            <WebLink to={item.to} style={{ color: palette.copper, fontWeight: 600 }}>
              {item.label}
            </WebLink>
          </li>
        ))}
        <li aria-current="page">{current}</li>
      </ol>
    </nav>
  );
}

export function DecoderEntryLinks({
  entries,
  model,
}: {
  entries: readonly ErrorCodeResult[];
  /** The visitor's model, carried along so the next page can compare it. */
  model?: string;
}): React.JSX.Element {
  const layout = useDecoderWebChrome().createLayoutStyles(usePalette());
  const { WebLink } = useDecoderWebChrome();
  const suffix = model?.trim() ? `?model=${encodeURIComponent(model.trim())}` : '';
  return (
    <>
      {entries.map((entry) => (
        <WebLink key={entry.id} to={buildDecoderPath(entry.brand, entry.code) + suffix}>
          <AppCard style={layout.compactGap}>
            <AppText variant="bodyStrong">
              {entry.brand} {entry.code} — {entry.title}
            </AppText>
            <AppText variant="caption" tone="muted">
              {entry.category} • {entry.model ?? 'Model not specified'}
              {entry.isSample ? ' • Sample' : ''}
            </AppText>
          </AppCard>
        </WebLink>
      ))}
    </>
  );
}
