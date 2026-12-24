import type { WebSection } from '../../routes.config';
import type { IconName } from '../icon';

export interface NavItem {
  path: string;
  label: string;
  icon: IconName;
  sections: readonly WebSection[];
}

export interface NavGroup {
  label: string;
  items: readonly NavItem[];
}

export const NAV_GROUPS: readonly NavGroup[] = [
  {
    label: 'Core workspace',
    items: [
      { path: '/', label: 'Overview', icon: 'overview', sections: ['home'] },
      {
        path: '/appliances',
        label: 'Appliances',
        icon: 'appliance',
        sections: ['appliances', 'appliance-detail', 'appliance-form'],
      },
      {
        path: '/purchases',
        label: 'Purchases',
        icon: 'receipt',
        sections: ['purchases', 'purchase-detail', 'purchase-form'],
      },
      { path: '/decoder', label: 'Error Decoder', icon: 'decoder', sections: ['decoder'] },
    ],
  },
  {
    label: 'Lifecycle & vault',
    items: [
      { path: '/warranties', label: 'Warranties', icon: 'shield', sections: ['warranties'] },
      {
        path: '/repairs',
        label: 'Repairs',
        icon: 'wrench',
        sections: ['repairs', 'repair-detail', 'repair-form'],
      },
      { path: '/care', label: 'Care', icon: 'calendar', sections: ['care'] },
      { path: '/documents', label: 'Documents', icon: 'folder', sections: ['documents'] },
      { path: '/reports', label: 'Reports', icon: 'chart', sections: ['reports'] },
    ],
  },
  {
    label: 'Administration',
    items: [
      { path: '/household', label: 'Household', icon: 'users', sections: ['household', 'join'] },
      { path: '/settings', label: 'Settings', icon: 'settings', sections: ['settings'] },
    ],
  },
];
