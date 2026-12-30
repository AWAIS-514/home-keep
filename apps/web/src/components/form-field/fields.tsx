import React, { useId, useState } from 'react';

import { usePalette } from '@homekeep/ui';

import { Icon } from '../icon';
import { FieldShell } from './FieldShell';
import { createFieldStyles } from './form-field.styles';
import type { BaseFieldProps, SelectOption } from './form-field.types';

export interface TextFieldProps extends BaseFieldProps {
  type?: 'text' | 'email' | 'password' | 'search' | 'url' | 'tel';
  placeholder?: string;
  autoComplete?: string;
  inputMode?: 'text' | 'decimal' | 'numeric';
  maxLength?: number;
  /** Offered while typing; any other value is still accepted. */
  suggestions?: readonly string[];
}

export function TextField({
  value,
  onChange,
  type = 'text',
  placeholder,
  autoComplete,
  inputMode,
  maxLength,
  suggestions,
  ...shell
}: TextFieldProps): React.JSX.Element {
  const listId = useId();
  const [showPassword, setShowPassword] = useState(false);
  const styles = createFieldStyles(usePalette());
  const isPassword = type === 'password';
  const inputType = isPassword && showPassword ? 'text' : type;

  return (
    <FieldShell {...shell}>
      {(control) => (
        <>
          {isPassword ? (
            <div style={styles.passwordWrap}>
              <input
                {...control}
                type={inputType}
                value={value}
                placeholder={placeholder}
                autoComplete={autoComplete}
                inputMode={inputMode}
                maxLength={maxLength}
                style={{ ...control.style, ...styles.passwordInput }}
                onChange={(event) => onChange(event.target.value)}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={styles.passwordToggle}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                <Icon name={showPassword ? 'eye-off' : 'eye'} size={18} />
              </button>
            </div>
          ) : (
            <>
              <input
                {...control}
                type={inputType}
                value={value}
                placeholder={placeholder}
                autoComplete={autoComplete}
                inputMode={inputMode}
                maxLength={maxLength}
                list={suggestions ? listId : undefined}
                onChange={(event) => onChange(event.target.value)}
              />
              {suggestions ? (
                <datalist id={listId}>
                  {suggestions.map((option) => (
                    <option key={option} value={option} />
                  ))}
                </datalist>
              ) : null}
            </>
          )}
        </>
      )}
    </FieldShell>
  );
}

export function TextAreaField({
  value,
  onChange,
  rows = 3,
  ...shell
}: BaseFieldProps & { rows?: number }): React.JSX.Element {
  return (
    <FieldShell {...shell}>
      {(control) => (
        <textarea
          {...control}
          rows={rows}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </FieldShell>
  );
}

export function SelectField({
  value,
  onChange,
  options,
  placeholder,
  ...shell
}: BaseFieldProps & {
  options: readonly SelectOption[];
  placeholder?: string;
}): React.JSX.Element {
  return (
    <FieldShell {...shell}>
      {(control) => (
        <select {...control} value={value} onChange={(event) => onChange(event.target.value)}>
          {placeholder !== undefined ? <option value="">{placeholder}</option> : null}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </FieldShell>
  );
}

/** Uses the browser's own calendar, which already follows the visitor's language and keyboard. */
export function DateField({
  value,
  onChange,
  min,
  max,
  ...shell
}: BaseFieldProps & { min?: string; max?: string }): React.JSX.Element {
  return (
    <FieldShell {...shell}>
      {(control) => (
        <input
          {...control}
          type="date"
          value={value}
          min={min}
          max={max}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </FieldShell>
  );
}

export function CheckboxField({
  label,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}): React.JSX.Element {
  const styles = createFieldStyles(usePalette());
  return (
    <label style={styles.checkboxRow}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        style={{ width: 20, height: 20, flexShrink: 0 }}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  );
}

export function FileField({
  onSelect,
  accept,
  multiple,
  ...shell
}: Omit<BaseFieldProps, 'value' | 'onChange'> & {
  onSelect: (files: File[]) => void;
  accept: string;
  multiple?: boolean;
}): React.JSX.Element {
  return (
    <FieldShell {...shell}>
      {(control) => (
        <input
          {...control}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            // Cleared so the same file can be chosen again after an error.
            event.target.value = '';
            if (files.length) onSelect(files);
          }}
        />
      )}
    </FieldShell>
  );
}
