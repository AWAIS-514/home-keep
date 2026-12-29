import React from 'react';
import { View } from 'react-native';

import type { SettingsTab } from '@homekeep/navigation';
import { useAuthStore } from '@homekeep/shared';
import { usePalette } from '@homekeep/ui';

import { ContentSettings } from './content-settings.web';
import { DataSettings } from './data-settings.web';
import { NotificationSettings } from './notification-settings.web';
import { ProfileSettings } from './profile-settings.web';
import { SecuritySettings } from './security-settings.web';
import { useSettingsWebChrome } from './components/web-chrome';

const TABS: readonly { value: SettingsTab; label: string }[] = [
  { value: 'profile', label: 'Profile & Region' },
  { value: 'notifications', label: 'Notifications' },
  { value: 'security', label: 'Password' },
  { value: 'data', label: 'My Data' },
  { value: 'content', label: 'Decoder Content' },
];

export function SettingsView({ tab }: { tab: SettingsTab }): React.JSX.Element {
  const { ChoicePills, NotFoundView, PageHeader, createLayoutStyles, useNavigation } =
    useSettingsWebChrome();
  const layout = createLayoutStyles(usePalette());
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
        onChange={(next: string) => navigate(next === 'profile' ? '/settings' : `/settings/${next}`)}
      />
      {tab === 'profile' ? <ProfileSettings user={user} /> : null}
      {tab === 'notifications' ? <NotificationSettings user={user} /> : null}
      {tab === 'security' ? <SecuritySettings user={user} /> : null}
      {tab === 'data' ? <DataSettings user={user} /> : null}
      {tab === 'content' ? <ContentSettings /> : null}
    </View>
  );
}
