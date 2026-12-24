import React from 'react';

import { radii, spacing, webFonts } from '@homekeep/shared';
import { usePalette } from '@homekeep/ui';

import { dismissToast, useToasts } from '../../core/feedback';

export function ToastHost(): React.JSX.Element {
  const palette = usePalette();
  const toasts = useToasts();
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: 'fixed',
        right: spacing.lg,
        bottom: spacing.lg,
        left: spacing.lg,
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: spacing.sm,
        pointerEvents: 'none',
      }}
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: spacing.md,
            maxWidth: 420,
            padding: `${spacing.md}px ${spacing.lg}px`,
            borderRadius: radii.md,
            backgroundColor: palette.obsidian,
            color: palette.obsidianInk,
            border: `1px solid ${palette.obsidianBorder}`,
            boxShadow: '0 12px 32px rgb(0 0 0 / 0.25)',
            font: `500 14px/20px ${webFonts.body}`,
            pointerEvents: 'auto',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: 8,
              height: 8,
              flexShrink: 0,
              borderRadius: radii.full,
              backgroundColor: palette.accent,
            }}
          />
          {toast.message}
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => dismissToast(toast.id)}
            style={{
              width: 28,
              height: 28,
              border: 0,
              background: 'none',
              color: 'inherit',
              fontSize: 18,
              cursor: 'pointer',
            }}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
