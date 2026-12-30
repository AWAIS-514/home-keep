import { useState } from 'react';

import type { User } from '@homekeep/shared';

import { useSettingsWebChrome } from '../components/web-chrome';
import type { RegionValues } from '../types/region.types';

export function useProfileSettings(user: User) {
  const { services, showToast, useServiceAction } = useSettingsWebChrome();
  const { run, errorMsg, isPending } = useServiceAction();
  const [name, setName] = useState(user.name);
  const [region, setRegion] = useState<RegionValues>({
    country: user.country,
    timeZone: user.timeZone,
    preferredCurrency: user.preferredCurrency,
    language: user.language,
  });

  const handleSave = async () => {
    const saved = await run(() => services.auth.updateProfile({ name, ...region }));
    if (saved) showToast('Profile saved.');
  };

  const handleSignOut = () => run(() => services.auth.signOut());

  return {
    name,
    setName,
    region,
    setRegion,
    errorMsg,
    isPending,
    handleSave,
    handleSignOut,
  };
}
