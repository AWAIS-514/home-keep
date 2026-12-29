import { Alert, PermissionsAndroid, Platform } from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { useScanReceipt as useFeatureScanReceipt } from '@homekeep/features/native';

import { toFileUpload } from '../../core/files/to-file-upload';
import { services, useServiceAction } from '../../core/services';

export function useScanReceipt(purchaseId?: string, onSaved?: () => void) {
  const { run } = useServiceAction();
  const vm = useFeatureScanReceipt(services, run, purchaseId, onSaved);

  const attachAsset = async (
    fileName?: string,
    uri?: string,
    base64?: string,
  ) => {
    const name = fileName?.trim() || 'receipt_scan.jpg';
    if (!uri && !base64) return;
    try {
      vm.attachReceipt(await toFileUpload(name, uri ?? '', base64));
    } catch {
      Alert.alert(
        'Receipt Unavailable',
        'Could not read that receipt photo. Try another file.',
      );
    }
  };

  const handleOpenCamera = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        Alert.alert(
          'Camera Permission',
          'Please allow camera access to scan receipts.',
        );
        return;
      }
    }
    const result = await launchCamera({
      mediaType: 'photo',
      saveToPhotos: false,
      includeBase64: true,
    });
    if (result.errorCode) {
      Alert.alert(
        'Camera Unavailable',
        'No hardware camera detected—choose a receipt photo from Gallery instead.',
      );
      return;
    }
    const asset = result.assets?.[0];
    if (asset) await attachAsset(asset.fileName, asset.uri, asset.base64);
  };

  const handlePickReceipt = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      selectionLimit: 1,
      includeBase64: true,
    });
    const asset = result.assets?.[0];
    if (asset) await attachAsset(asset.fileName, asset.uri, asset.base64);
  };

  return {
    ...vm,
    handleOpenCamera,
    handlePickReceipt,
  };
}
