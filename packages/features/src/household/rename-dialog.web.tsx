import React, { useState } from 'react';
import { View } from 'react-native';

import { AppButton, usePalette } from '@homekeep/ui';

import { useHouseholdWebChrome } from './components/web-chrome';

export function RenameDialog({
  currentName,
  onClose,
}: {
  currentName: string;
  onClose: () => void;
}): React.JSX.Element {
  const { Dialog, FormError, TextField, createLayoutStyles, services, showToast, useServiceAction } =
    useHouseholdWebChrome();
  const layout = createLayoutStyles(usePalette());
  const { run, errorMsg, isPending } = useServiceAction();
  const [name, setName] = useState(currentName);

  const handleSave = async () => {
    const saved = await run(() => services.household.rename(name));
    if (!saved) return;
    showToast('Household renamed.');
    onClose();
  };

  return (
    <Dialog title="Rename household" onClose={onClose}>
      <TextField label="Household name" required value={name} onChange={setName} />
      <FormError message={errorMsg} />
      <View style={layout.linkRow}>
        <AppButton label="Save Name" loading={isPending} onPress={handleSave} />
        <AppButton label="Cancel" variant="secondary" onPress={onClose} />
      </View>
    </Dialog>
  );
}
