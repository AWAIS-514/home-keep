import type { ViewStyle } from 'react-native';

export type StatusPillTone = 'sage' | 'copper' | 'danger' | 'neutral';

export interface StatusPillProps {
  label: string;
  tone?: StatusPillTone;
  style?: ViewStyle;
}
