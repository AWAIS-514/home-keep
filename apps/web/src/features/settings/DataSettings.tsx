import React, { useState } from 'react';
import { View } from 'react-native';

import { isDemoUser, type User } from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { Dialog, FormError, TextField } from '../../components';
import { showToast } from '../../core/feedback';
import { downloadJson } from '../../core/files';
import { useNavigation } from '../../core/navigation';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';

const CONFIRM_WORD = 'DELETE';

export function DataSettings({ user }: { user: User }): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { navigate } = useNavigation();
  const { run, errorMsg, setErrorMsg, isPending } = useServiceAction();
  const [isDeleting, setIsDeleting] = useState(false);
  const [typed, setTyped] = useState('');
  const isDemo = isDemoUser(user.id);

  const handleExport = () =>
    run(async () => {
      const data = await services.auth.exportData();
      downloadJson(`homekeep-data-${data.exportedAt.slice(0, 10)}.json`, data);
      showToast('Your data was downloaded.');
    });

  const handleDelete = async () => {
    if (typed.trim() !== CONFIRM_WORD) return setErrorMsg(`Type ${CONFIRM_WORD} to confirm.`);
    const deleted = await run(() => services.auth.deleteAccount());
    if (!deleted) return;
    navigate('/', { replace: true });
    showToast(isDemo ? 'Demo data was reset.' : 'Your account was deleted.');
  };

  const closeDialog = () => {
    setIsDeleting(false);
    setTyped('');
    setErrorMsg('');
  };

  return (
    <View style={layout.section}>
      <AppCard style={layout.formCard}>
        <AppText variant="titleSm">Download my data</AppText>
        <AppText variant="body" tone="muted">
          A JSON file with your profile and, for each of your households, the purchases, appliances,
          repairs and other records you can see. Uploaded files are listed in it; download those
          from Documents.
        </AppText>
        <AppButton
          label="Download My Data"
          variant="secondary"
          loading={isPending && !isDeleting}
          style={layout.startBtn}
          onPress={handleExport}
        />
        {!isDeleting ? <FormError message={errorMsg} /> : null}
      </AppCard>
      <AppCard style={layout.formCard}>
        <AppText variant="titleSm">{isDemo ? 'Reset demo data' : 'Delete my account'}</AppText>
        <AppText variant="body" tone="muted">
          {isDemo
            ? 'Puts the demo household and its people back as they were, and signs you out.'
            : 'Removes your account, your private records and every household only you use. What you shared in other households stays there. This cannot be undone.'}
        </AppText>
        <AppButton
          label={isDemo ? 'Reset Demo Data…' : 'Delete My Account…'}
          variant="secondary"
          style={layout.startBtn}
          onPress={() => setIsDeleting(true)}
        />
      </AppCard>

      {isDeleting ? (
        <Dialog title={isDemo ? 'Reset demo data?' : 'Delete your account?'} onClose={closeDialog}>
          <AppText variant="body">
            {isDemo
              ? 'All changes to the demo household will be lost, whichever demo person made them.'
              : `Everything saved for ${user.email} will be removed for good. Download your data first if you may need it.`}
          </AppText>
          <TextField
            label={`Type ${CONFIRM_WORD} to confirm`}
            required
            value={typed}
            onChange={setTyped}
          />
          <FormError message={errorMsg} />
          <View style={layout.linkRow}>
            <AppButton
              label={isDemo ? 'Reset Now' : 'Delete for Good'}
              loading={isPending}
              onPress={handleDelete}
            />
            <AppButton label="Cancel" variant="secondary" onPress={closeDialog} />
          </View>
        </Dialog>
      ) : null}
    </View>
  );
}
