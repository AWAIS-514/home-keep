import React from 'react';
import { Pressable } from 'react-native';

import { AppText } from '@homekeep/ui';

export function TextLink({ label, onPress }: { label: string; onPress: () => void }): React.JSX.Element {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={8}>
      <AppText variant="bodyStrong" tone="copper">
        {label}
      </AppText>
    </Pressable>
  );
}
