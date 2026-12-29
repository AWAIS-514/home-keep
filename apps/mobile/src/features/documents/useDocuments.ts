import { useRef } from 'react';
import { Alert, Linking } from 'react-native';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';

import { useDocuments as useFeatureDocuments } from '@homekeep/features/native';
import type { DocumentItem } from '@homekeep/shared';

import { toFileUpload } from '../../core/files/to-file-upload';
import { services, useServiceAction } from '../../core/services';

export type { MobileDocumentScope as DocScope } from '@homekeep/features/native';

export function useDocuments() {
  const { run } = useServiceAction();
  const vm = useFeatureDocuments(services, run);
  const addSheetRef = useRef<BottomSheetModal | null>(null);

  const openAddSheet = () => {
    addSheetRef.current?.present();
  };

  const closeAddSheet = () => {
    addSheetRef.current?.dismiss();
  };

  const attachAsset = async (fileName?: string, uri?: string, base64?: string) => {
    const name = fileName?.trim() || 'document.jpg';
    if (!uri && !base64) return;
    try {
      vm.attachFile(await toFileUpload(name, uri ?? '', base64));
    } catch {
      Alert.alert('File Unavailable', 'Could not read that file. Try another photo.');
    }
  };

  const handlePickFile = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      selectionLimit: 1,
      includeBase64: true,
    });
    const asset = result.assets?.[0];
    if (asset) await attachAsset(asset.fileName, asset.uri, asset.base64);
  };

  const handleOpenCamera = async () => {
    const result = await launchCamera({
      mediaType: 'photo',
      saveToPhotos: false,
      includeBase64: true,
    });
    const asset = result.assets?.[0];
    if (asset) await attachAsset(asset.fileName, asset.uri, asset.base64);
  };

  const handleAdd = () => {
    if (vm.handleAdd()) addSheetRef.current?.dismiss();
  };

  const handleOpen = async (doc: DocumentItem) => {
    if (doc.isPublicManualLink && doc.url.startsWith('http')) {
      const ok = await Linking.canOpenURL(doc.url).catch(() => false);
      if (ok) {
        await Linking.openURL(doc.url);
        return;
      }
      Alert.alert(doc.title, `Could not open ${doc.url}`);
      return;
    }
    const file = await vm.openDocument(doc.id);
    if (!file) return;
    Alert.alert(doc.title, `Opened ${doc.fileName ?? doc.title}.`);
  };

  return {
    ...vm,
    addSheetRef,
    openAddSheet,
    closeAddSheet,
    handlePickFile,
    handleOpenCamera,
    handleAdd,
    handleOpen,
  };
}
