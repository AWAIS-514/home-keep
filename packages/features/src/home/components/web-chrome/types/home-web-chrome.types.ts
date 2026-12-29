import type React from 'react';
import type { HomeNavigate } from './home-navigate.types';

export interface HomeWebChrome {
  IconTile: React.ComponentType<any>;
  PageHeader: React.ComponentType<any>;
  SectionCard: React.ComponentType<any>;
  StateMessage: React.ComponentType<any>;
  WebLink: React.ComponentType<any>;
  ApplianceThumb: React.ComponentType<any>;
  WarrantyMeter: React.ComponentType<any>;
  DeadlineRows: React.ComponentType<any>;
  RepairTable: React.ComponentType<any>;
  DecoderSearchForm: React.ComponentType<{
    value: string;
    onChange: (value: string) => void;
    onSubmit: () => void;
    formStyle: any;
    inputStyle: any;
  }>;
  createLayoutStyles: (palette: any) => any;
  createHomeViewStyles: (palette: any) => any;
  useNavigation: () => HomeNavigate;
}
