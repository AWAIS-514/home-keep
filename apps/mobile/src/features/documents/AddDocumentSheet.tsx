import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { BottomSheetTextInput } from '@gorhom/bottom-sheet';

import { type DocumentType } from '@homekeep/shared';
import { AppButton, StatusPill, usePalette } from '@homekeep/ui';

import { FormBottomSheet } from '../../components';
import { createScreenStyles } from '../../styles/screen.styles';
import type { useDocuments } from './useDocuments';

const DOC_TYPES: readonly DocumentType[] = [
  'receipt',
  'manual',
  'warranty_certificate',
  'invoice',
  'service_report',
];

export function AddDocumentSheet({
  vm,
}: {
  vm: ReturnType<typeof useDocuments>;
}): React.JSX.Element {
  const palette = usePalette();
  const styles = createScreenStyles(palette);

  return (
    <FormBottomSheet
      sheetRef={vm.addSheetRef}
      title={vm.scope === 'public' ? 'Add Public Manufacturer Manual' : 'Upload Private Document'}
      onClose={vm.closeAddSheet}
      snapPoints={['72%', '90%']}
    >
      <BottomSheetTextInput
        value={vm.title}
        onChangeText={vm.setTitle}
        placeholder="Document title"
        placeholderTextColor={palette.muted}
        style={styles.input}
      />

      {vm.scope === 'public' ? (
        <BottomSheetTextInput
          value={vm.urlOrFile}
          onChangeText={vm.setUrlOrFile}
          placeholder="https://manufacturer.com/manual"
          placeholderTextColor={palette.muted}
          style={styles.input}
        />
      ) : (
        <View style={styles.wrapRow}>
          <AppButton label="Choose photo" variant="secondary" onPress={vm.handlePickFile} />
          <AppButton label="Take photo" variant="secondary" onPress={vm.handleOpenCamera} />
        </View>
      )}
      {vm.scope === 'private' && vm.file ? (
        <AppButton label={`Chosen: ${vm.file.name}`} variant="ghost" onPress={vm.handlePickFile} />
      ) : null}

      <View style={styles.wrapRow}>
        {DOC_TYPES.map((dt) => (
          <Pressable key={dt} onPress={() => vm.setDocType(dt)}>
            <StatusPill label={dt} tone={vm.docType === dt ? 'copper' : 'neutral'} />
          </Pressable>
        ))}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.wrapRow}
      >
        {vm.appliances.map((app) => (
          <Pressable key={app.id} onPress={() => vm.setApplianceId(app.id)}>
            <StatusPill label={app.name} tone={vm.applianceId === app.id ? 'sage' : 'neutral'} />
          </Pressable>
        ))}
      </ScrollView>

      <AppButton label="Save Document" variant="obsidian" onPress={vm.handleAdd} />
    </FormBottomSheet>
  );
}
