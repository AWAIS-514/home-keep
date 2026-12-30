import React, { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { usePalette } from '@homekeep/ui';

import { createPasswordInputStyles } from './password-input.styles';
import type { PasswordInputProps } from './password-input.types';

export function PasswordInput({
  value,
  onChangeText,
  placeholder = '••••••••',
  inputStyle,
}: PasswordInputProps): React.JSX.Element {
  const palette = usePalette();
  const styles = createPasswordInputStyles();
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.wrapper}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={!visible}
        placeholder={placeholder}
        placeholderTextColor={palette.muted}
        style={[inputStyle, styles.inputPadding]}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={visible ? 'Hide password' : 'Show password'}
        hitSlop={8}
        style={styles.toggleButton}
        onPress={() => setVisible((prev) => !prev)}
      >
        <Ionicons
          name={visible ? 'eye-off-outline' : 'eye-outline'}
          size={20}
          color={palette.muted}
        />
      </Pressable>
    </View>
  );
}
