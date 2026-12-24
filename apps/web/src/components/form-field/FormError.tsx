import React from 'react';

import { AppText } from '@homekeep/ui';

export function FormError({ message }: { message: string }): React.JSX.Element | null {
  if (!message) return null;
  return (
    <AppText variant="bodyStrong" tone="danger" accessibilityRole="alert">
      {message}
    </AppText>
  );
}
