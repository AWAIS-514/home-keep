import type { TextProps } from 'react-native';

import type { typography } from '@homekeep/shared';

export type AppTextVariant = keyof typeof typography;
export type AppTextTone =
  'default' | 'muted' | 'copper' | 'sage' | 'danger' | 'inverse' | 'inverseMuted';

export interface AppTextProps extends TextProps {
  variant?: AppTextVariant;
  tone?: AppTextTone;
}
