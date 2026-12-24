import React, { useEffect, useId, useRef } from 'react';

import { radii, spacing, webFonts } from '@homekeep/shared';
import { usePalette } from '@homekeep/ui';

import { IconButton } from '../icon-button';

export interface DialogProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

/** Mount it to open it. The browser's own dialog keeps focus inside and closes on Escape. */
export function Dialog({ title, onClose, children }: DialogProps): React.JSX.Element {
  const palette = usePalette();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const element = ref.current;
    const opener = document.activeElement;
    if (element && !element.open) {
      if (typeof element.showModal === 'function') element.showModal();
      else element.setAttribute('open', '');
    }
    return () => {
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="hk-dialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      style={{
        borderRadius: radii.xl,
        backgroundColor: palette.surface,
        color: palette.ink,
        border: `1px solid ${palette.border}`,
        boxShadow: '0 24px 60px rgba(20, 19, 17, 0.24)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: spacing.md,
          padding: `${spacing.lg}px ${spacing.xxl}px`,
          borderBottom: `1px solid ${palette.border}`,
          position: 'sticky',
          top: 0,
          backgroundColor: palette.surface,
          zIndex: 2,
        }}
      >
        <h2 id={titleId} style={{ margin: 0, font: `700 18px/24px ${webFonts.display}` }}>
          {title}
        </h2>
        <IconButton icon="close" label="Close dialog" onClick={onClose} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.lg, padding: spacing.xxl }}>
        {children}
      </div>
    </dialog>
  );
}
