import type { ViewProps } from 'react-native';

export type AppCardVariant = 'default' | 'obsidian' | 'subtle' | 'copperSoft';

export interface AppCardProps extends ViewProps {
  variant?: AppCardVariant;
  padded?: boolean;
}
