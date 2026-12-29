import { useState } from 'react';
import { Alert } from 'react-native';

import {
  type HomeKeepServices,
  type ProfileInput,
  useAppStateStore,
  useAuthStore,
} from '@homekeep/shared';

import type { ServiceRun } from '../../service-run.types';

export function useSettings(
  onSignedOut: () => void,
  services: HomeKeepServices,
  run: ServiceRun,
  afterSessionEnded: () => Promise<void>,
) {
  const isDarkTheme = useAppStateStore((s) => s.isDarkTheme);
  const toggleTheme = useAppStateStore((s) => s.toggleTheme);
  const user = useAuthStore((s) => s.user);

  const [name, setName] = useState(user?.name ?? '');
  const [country, setCountry] = useState(user?.country ?? 'US');
  const [timeZone, setTimeZone] = useState(user?.timeZone ?? 'America/New_York');
  const [currency, setCurrency] = useState(user?.preferredCurrency ?? 'USD');

  const updateProfile = (patch: Partial<ProfileInput>) => {
    void run(async () => {
      await services.auth.updateProfile(patch);
    });
  };

  const handleSaveProfile = () => {
    if (!name.trim()) return;
    void run(async () => {
      await services.auth.updateProfile({
        name: name.trim(),
        country: country.trim() || 'US',
        timeZone: timeZone.trim() || 'UTC',
        preferredCurrency: currency.trim() || 'USD',
      });
      Alert.alert('Saved', 'Profile & regional settings updated.');
    });
  };

  const handleSignOut = async () => {
    const signedOut = await run(() => services.auth.signOut());
    if (!signedOut) return;
    await afterSessionEnded();
    onSignedOut();
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This removes your local HomeKeep account and signs you out. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Account',
          style: 'destructive',
          onPress: () => {
            void run(async () => {
              await services.auth.deleteAccount();
              await afterSessionEnded();
              onSignedOut();
            });
          },
        },
      ],
    );
  };

  return {
    user,
    isDarkTheme,
    toggleTheme,
    updateProfile,
    name,
    setName,
    country,
    setCountry,
    timeZone,
    setTimeZone,
    currency,
    setCurrency,
    handleSaveProfile,
    handleSignOut,
    handleDeleteAccount,
  };
}
