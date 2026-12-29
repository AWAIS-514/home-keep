import React from 'react';
import { View } from 'react-native';

import { AppButton, usePalette } from '@homekeep/ui';

import { useCareWebChrome } from './components/web-chrome';

export function TaskDialogActions({
  label,
  isPending,
  errorMsg,
  onSubmit,
  onClose,
}: {
  label: string;
  isPending: boolean;
  errorMsg: string;
  onSubmit: () => void;
  onClose: () => void;
}): React.JSX.Element {
  const { FormError, createLayoutStyles } = useCareWebChrome();
  const layout = createLayoutStyles(usePalette());
  return (
    <>
      <FormError message={errorMsg} />
      <View style={layout.linkRow}>
        <AppButton label={label} loading={isPending} onPress={onSubmit} />
        <AppButton label="Cancel" variant="secondary" onPress={onClose} />
      </View>
    </>
  );
}
