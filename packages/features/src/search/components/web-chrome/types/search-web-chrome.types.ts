import type React from 'react';
import type { SearchNavigate } from './search-navigate.types';

export interface SearchWebChrome {
  PageHeader: React.ComponentType<any>;
  TextField: React.ComponentType<any>;
  WebLink: React.ComponentType<any>;
  StateMessage: React.ComponentType<any>;
  createLayoutStyles: (palette: any) => any;
  useNavigation: () => SearchNavigate;
}
