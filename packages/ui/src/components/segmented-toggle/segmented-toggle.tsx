import React from 'react';
import { Pressable, View } from 'react-native';

import { usePalette } from '../../usePalette';
import { AppText } from '../app-text';
import { createSegmentedToggleStyles } from './segmented-toggle.styles';
import type { SegmentedToggleProps } from './segmented-toggle.types';

export function SegmentedToggle<TValue extends string>({
  options,
  value,
  onChange,
  style,
}: SegmentedToggleProps<TValue>): React.JSX.Element {
  const palette = usePalette();
  const styles = createSegmentedToggleStyles(palette);

  return (
    <View style={[styles.track, style]}>
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            style={[styles.tab, isActive ? styles.tabActive : styles.tabInactive]}
          >
            <AppText variant="caption" tone={isActive ? 'default' : 'muted'}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
