import type React from 'react';
import type { PressableProps, ViewStyle } from 'react-native';

export type AppButtonVariant = 'primary' | 'obsidian' | 'secondary' | 'ghost';

export interface AppButtonProps extends Omit<PressableProps, 'style'> {
  label: string;
  variant?: AppButtonVariant;
  /** Small is for actions repeated on every row of a list. */
  size?: 'md' | 'sm';
  loading?: boolean;
  /** Decorative, shown before the label. */
  icon?: React.ReactNode;
  style?: ViewStyle;
}
