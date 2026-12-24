import { useState } from 'react';
import { Alert } from 'react-native';

import { useAppStateStore, useAuthStore } from '@homekeep/shared';

import { clearAuthTokens } from '../../core/storage';

export function useSettings(onSignedOut: () => void) {
  const isDarkTheme = useAppStateStore((s) => s.isDarkTheme);
  const toggleTheme = useAppStateStore((s) => s.toggleTheme);
  const { user, updateProfile, deleteAccount, clearSession } = useAuthStore();

  const [name, setName] = useState(user?.name ?? '');
  const [country, setCountry] = useState(user?.country ?? 'US');
  const [timeZone, setTimeZone] = useState(user?.timeZone ?? 'America/New_York');
  const [currency, setCurrency] = useState(user?.preferredCurrency ?? 'USD');

  const handleSaveProfile = () => {
    if (!name.trim()) return;
    updateProfile({
      name: name.trim(),
      country: country.trim() || 'US',
      timeZone: timeZone.trim() || 'UTC',
      preferredCurrency: currency.trim() || 'USD',
    });
    Alert.alert('Saved', 'Profile & regional settings updated.');
  };

  const handleSignOut = async () => {
    await clearAuthTokens().catch(() => undefined);
    clearSession();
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
          onPress: async () => {
            await clearAuthTokens().catch(() => undefined);
            deleteAccount();
            onSignedOut();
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
