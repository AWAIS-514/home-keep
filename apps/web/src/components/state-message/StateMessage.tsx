import React from 'react';

import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { createWebLayoutStyles } from '../../styles/layout.styles';

/** Shared look for empty, not-found and error states. */
export function StateMessage({
  title,
  message,
  actionLabel,
  onAction,
}: {
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  return (
    <AppCard style={{ ...layout.emptyState, paddingVertical: 40 }}>
      <AppText variant="titleSm" style={layout.centerText}>
        {title}
      </AppText>
      {message ? (
        <AppText variant="body" tone="muted" style={layout.centerText}>
          {message}
        </AppText>
      ) : null}
      {actionLabel && onAction ? <AppButton label={actionLabel} onPress={onAction} /> : null}
    </AppCard>
  );
}
