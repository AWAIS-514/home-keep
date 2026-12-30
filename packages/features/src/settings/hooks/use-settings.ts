import { useState } from 'react';
import { Alert } from 'react-native';

import {
  type HomeKeepServices,
  isDemoUser,
  type Language,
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
  const [language, setLanguage] = useState<Language>(user?.language ?? 'en-US');

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');

  const isDemo = user ? isDemoUser(user.id) : false;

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
        country: country.trim().toUpperCase() || 'US',
        timeZone: timeZone.trim() || 'UTC',
        preferredCurrency: currency.trim().toUpperCase() || 'USD',
        language,
      });
      Alert.alert('Saved', 'Profile & regional settings updated.');
    });
  };

  const handleExportData = async () => {
    await run(async () => {
      const data = await services.auth.exportData();
      Alert.alert(
        'Data Export Ready',
        `Exported ${data.records.appliances.length} appliances and ${data.records.purchases.length} purchases at ${data.exportedAt.slice(0, 10)}.`,
      );
    });
  };

  const openDeleteModal = () => {
    setDeletePassword('');
    setDeleteError('');
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setDeletePassword('');
    setDeleteError('');
  };

  const confirmDeleteAccount = async (): Promise<boolean> => {
    setDeleteError('');
    if (!isDemo && !deletePassword) {
      setDeleteError('Password is required to delete your account.');
      return false;
    }
    const deleted = await run(() =>
      services.auth.deleteAccount(isDemo ? undefined : deletePassword),
    );
    if (!deleted) return false;
    closeDeleteModal();
    await afterSessionEnded();
    onSignedOut();
    return true;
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
    isDemo,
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
    language,
    setLanguage,
    handleSaveProfile,
    handleExportData,
    handleSignOut,
    handleDeleteAccount,
    isDeleteModalOpen,
    deletePassword,
    setDeletePassword,
    deleteError,
    openDeleteModal,
    closeDeleteModal,
    confirmDeleteAccount,
  };
}
