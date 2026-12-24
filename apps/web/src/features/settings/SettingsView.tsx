import React from 'react';
import { View } from 'react-native';

import { useAuthStore } from '@homekeep/shared';
import { usePalette } from '@homekeep/ui';

import { ChoicePills, PageHeader } from '../../components';
import { useNavigation } from '../../core/navigation';
import type { SettingsTab } from '../../routes.config';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { NotFoundView } from '../not-found';
import { ContentSettings } from './ContentSettings';
import { DataSettings } from './DataSettings';
import { NotificationSettings } from './NotificationSettings';
import { ProfileSettings } from './ProfileSettings';
import { SecuritySettings } from './SecuritySettings';

const TABS: readonly { value: SettingsTab; label: string }[] = [
  { value: 'profile', label: 'Profile & Region' },
  { value: 'notifications', label: 'Notifications' },
  { value: 'security', label: 'Password' },
  { value: 'data', label: 'My Data' },
  { value: 'content', label: 'Decoder Content' },
];

export function SettingsView({ tab }: { tab: SettingsTab }): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { navigate } = useNavigation();
  const user = useAuthStore((s) => s.user);
  const canManageContent = user?.platformRole === 'admin' || user?.platformRole === 'editor';

  if (!user || (tab === 'content' && !canManageContent)) return <NotFoundView />;

  return (
    <View style={layout.section}>
      <PageHeader eyebrow="Configuration" title="Settings" />
      <ChoicePills
        label="Settings sections"
        options={TABS.filter((t) => t.value !== 'content' || canManageContent)}
        value={tab}
        onChange={(next) => navigate(next === 'profile' ? '/settings' : `/settings/${next}`)}
      />
      {tab === 'profile' ? <ProfileSettings user={user} /> : null}
      {tab === 'notifications' ? <NotificationSettings user={user} /> : null}
      {tab === 'security' ? <SecuritySettings user={user} /> : null}
      {tab === 'data' ? <DataSettings user={user} /> : null}
      {tab === 'content' ? <ContentSettings /> : null}
    </View>
  );
}
