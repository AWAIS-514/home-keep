import React from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { usePalette } from '../../usePalette';
import { AppText } from '../app-text';
import { createSearchBarStyles } from './search-bar.styles';
import type { SearchBarProps } from './search-bar.types';

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search...',
  style,
}: SearchBarProps): React.JSX.Element {
  const palette = usePalette();
  const styles = createSearchBarStyles(palette);

  return (
    <View style={[styles.container, style]}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={palette.muted}
        style={styles.input}
      />
      {value.length > 0 ? (
        <Pressable
          onPress={() => onChangeText('')}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={8}
        >
          <AppText variant="caption" tone="muted">
            Clear
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}
