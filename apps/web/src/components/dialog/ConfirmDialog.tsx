import React from 'react';
import { View } from 'react-native';

import { AppButton, AppText, usePalette } from '@homekeep/ui';

import { createWebLayoutStyles } from '../../styles/layout.styles';
import { Dialog } from './Dialog';

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  isPending,
  errorMsg,
  onConfirm,
  onClose,
}: {
  title: string;
  message: string;
  confirmLabel: string;
  isPending?: boolean;
  errorMsg?: string;
  onConfirm: () => void;
  onClose: () => void;
}): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  return (
    <Dialog title={title} onClose={onClose}>
      <AppText variant="body">{message}</AppText>
      {errorMsg ? (
        <AppText variant="bodyStrong" tone="danger" accessibilityRole="alert">
          {errorMsg}
        </AppText>
      ) : null}
      <View style={layout.linkRow}>
        <AppButton label={confirmLabel} loading={isPending} onPress={onConfirm} />
        <AppButton label="Cancel" variant="secondary" onPress={onClose} />
      </View>
    </Dialog>
  );
}
