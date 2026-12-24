import React, { useId } from 'react';

import { usePalette } from '@homekeep/ui';

import { createFieldStyles } from './form-field.styles';
import type { BaseFieldProps } from './form-field.types';

export interface ControlProps {
  id: string;
  required?: boolean;
  disabled?: boolean;
  'aria-invalid'?: true;
  'aria-describedby'?: string;
  style: React.CSSProperties;
}

type FieldShellProps = Pick<
  BaseFieldProps,
  'label' | 'hint' | 'error' | 'required' | 'disabled' | 'wide'
> & { children: (control: ControlProps) => React.ReactNode };

/** Ties a label, hint and error to one control so screen readers announce them together. */
export function FieldShell({
  label,
  hint,
  error,
  required,
  disabled,
  wide,
  children,
}: FieldShellProps): React.JSX.Element {
  const styles = createFieldStyles(usePalette());
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');

  return (
    <div style={styles.field} className={wide ? 'hk-full' : undefined}>
      <label htmlFor={id} style={styles.label}>
        {label}
        {required ? <span aria-hidden="true"> *</span> : null}
      </label>
      {children({
        id,
        required,
        disabled,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': describedBy || undefined,
        style: styles.control,
      })}
      {hint ? (
        <span id={`${id}-hint`} style={styles.hint}>
          {hint}
        </span>
      ) : null}
      {error ? (
        <span id={`${id}-error`} role="alert" style={styles.error}>
          {error}
        </span>
      ) : null}
    </div>
  );
}
