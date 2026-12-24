import type { ViewStyle } from 'react-native';

export interface SegmentedOption<TValue extends string> {
  value: TValue;
  label: string;
}

export interface SegmentedToggleProps<TValue extends string> {
  options: readonly SegmentedOption<TValue>[];
  value: TValue;
  onChange: (nextValue: TValue) => void;
  style?: ViewStyle;
}
