import type { ViewStyle } from 'react-native';

export interface ProgressBarProps {
  /** Percentage from 0 to 100. */
  value: number;
  tone?: 'sage' | 'copper' | 'obsidian';
  height?: number;
  style?: ViewStyle;
}
