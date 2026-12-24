import React from 'react';

import { radii, spacing, webFonts } from '@homekeep/shared';
import { usePalette } from '@homekeep/ui';

import type { SelectOption } from '../form-field';

export function ChoicePills({
  label,
  options,
  value,
  onChange,
}: {
  /** Read out by screen readers to name the group. */
  label: string;
  options: readonly SelectOption[];
  value: string;
  onChange: (value: string) => void;
}): React.JSX.Element {
  const palette = usePalette();
  return (
    <div role="group" aria-label={label} className="hk-pills">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            style={{
              minHeight: 36,
              padding: `${spacing.xs}px ${spacing.lg}px`,
              borderRadius: radii.md,
              border: `1px solid ${active ? palette.accentFill : palette.border}`,
              backgroundColor: active ? palette.accentFill : palette.surface,
              color: active ? palette.white : palette.muted,
              font: `600 13px/18px ${webFonts.body}`,
              cursor: 'pointer',
            }}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
