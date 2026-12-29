import type React from 'react';
import type { WarrantiesNavigate } from './warranties-navigate.types';

export interface WarrantiesWebChrome {
  PageHeader: React.ComponentType<any>;
  ChoicePills: React.ComponentType<any>;
  StateMessage: React.ComponentType<any>;
  WebLink: React.ComponentType<any>;
  DeadlineList: React.ComponentType<any>;
  createLayoutStyles: (palette: any) => any;
  useNavigation: () => WarrantiesNavigate;
}
