import React from 'react';

import { AppButton } from '@homekeep/ui';

export function DecoderSearchForm({
  value,
  onChange,
  onSubmit,
  formStyle,
  inputStyle,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  formStyle: React.CSSProperties;
  inputStyle: React.CSSProperties;
}): React.JSX.Element {
  return (
    <form
      style={formStyle}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <input
        aria-label="Error code"
        placeholder="For example 4C"
        value={value}
        style={inputStyle}
        onChange={(event) => onChange(event.target.value)}
      />
      <AppButton label="Decode" onPress={onSubmit} />
    </form>
  );
}
