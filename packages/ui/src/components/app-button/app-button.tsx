import React from 'react';
import { ActivityIndicator, Pressable } from 'react-native';

import { usePalette } from '../../usePalette';
import { AppText } from '../app-text';
import { appButtonStaticStyles, getAppButtonStyle } from './app-button.styles';
import type { AppButtonProps } from './app-button.types';

export function AppButton({
  label,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  disabled = false,
  style,
  ...rest
}: AppButtonProps): React.JSX.Element {
  const palette = usePalette();
  const isDisabled = disabled || loading;
  const containerStyle = getAppButtonStyle(palette, variant, isDisabled, size);

  const textTone =
    variant === 'primary' || variant === 'obsidian'
      ? 'inverse'
      : variant === 'ghost'
        ? 'copper'
        : 'default';

  return (
    <Pressable
      disabled={isDisabled}
      accessibilityRole="button"
      // Only React Native Web reports hovering.
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
        containerStyle,
        hovered && !isDisabled ? appButtonStaticStyles.hovered : null,
        pressed && !isDisabled ? appButtonStaticStyles.pressed : null,
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={textTone === 'inverse' ? palette.obsidianInk : palette.copper}
        />
      ) : (
        icon
      )}
      <AppText variant="bodyStrong" tone={textTone}>
        {label}
      </AppText>
    </Pressable>
  );
}
