import React from 'react';

import { NotificationsView as FeatureNotificationsView } from '@homekeep/features';

import { NotificationsWebChrome } from './NotificationsWebChrome';

export function NotificationsView(): React.JSX.Element {
  return (
    <NotificationsWebChrome>
      <FeatureNotificationsView />
    </NotificationsWebChrome>
  );
}
