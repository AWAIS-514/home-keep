import React from 'react';

import { usePalette } from '@homekeep/ui';

import { Icon, type IconName } from '../icon';

interface IconButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  'aria-label' | 'children' | 'style' | 'title' | 'type'
> {
  icon: IconName;
  /** Read by screen readers and shown as a tooltip. */
  label: string;
  /** A small number on the icon, for example unread messages. */
  count?: number;
}

export function IconButton({
  icon,
  label,
  count = 0,
  className = '',
  ...rest
}: IconButtonProps): React.JSX.Element {
  const palette = usePalette();
  return (
    <button
      {...rest}
      type="button"
      aria-label={label}
      title={label}
      className={`hk-icon-button ${className}`}
      style={{
        color: palette.ink,
        // The hover colour comes from the style sheet.
        ['--hk-hover' as string]: palette.surfaceElevated,
      }}
    >
      <Icon name={icon} />
      {count > 0 ? (
        <span
          className="hk-badge"
          aria-hidden="true"
          style={{ backgroundColor: palette.copperFill }}
        >
          {count > 9 ? '9+' : count}
        </span>
      ) : null}
    </button>
  );
}
