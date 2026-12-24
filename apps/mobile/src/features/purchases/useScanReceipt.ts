import { useEffect, useState } from 'react';
import { Alert, PermissionsAndroid, Platform } from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';

import {
  useAuthStore,
  useHomeKeepDataStore,
  validateReceiptUpload,
} from '@homekeep/shared';

export function useScanReceipt(purchaseId?: string, onSaved?: () => void) {
  const {
    purchases,
    appliances,
    addPurchase,
    updatePurchase,
    linkPurchaseToAppliances,
  } = useHomeKeepDataStore();
  const user = useAuthStore((s) => s.user);

  const existing = purchaseId ? purchases.find((p) => p.id === purchaseId) : undefined;

  const [productName, setProductName] = useState(
    existing?.productName ?? 'Bosch 800 Series Dishwasher',
  );
  const [brand, setBrand] = useState(existing?.brand ?? 'Bosch');
  const [model, setModel] = useState(existing?.model ?? 'SHPM88Z75N');
  const [seller, setSeller] = useState(existing?.seller ?? 'Best Buy');
  const [purchaseDate, setPurchaseDate] = useState(
    existing?.purchaseDate ?? new Date().toISOString().slice(0, 10),
  );
  const [price, setPrice] = useState(existing ? String(existing.price) : '1199.00');
  const [currency, setCurrency] = useState(
    existing?.currency ?? user?.preferredCurrency ?? 'USD',
  );
  const [orderRef, setOrderRef] = useState(existing?.orderReference ?? '');
  const [paymentNote, setPaymentNote] = useState(existing?.paymentNote ?? '');
  const [receiptFileName, setReceiptFileName] = useState(
    existing?.receiptFileUrl ?? 'receipt_scan.jpg',
  );
  const [linkedApplianceIds, setLinkedApplianceIds] = useState<string[]>(
    existing?.linkedApplianceIds ?? [],
  );
  const [errorMsg, setErrorMsg] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    if (!existing) return;
    setProductName(existing.productName);
    setBrand(existing.brand);
    setModel(existing.model ?? '');
    setSeller(existing.seller);
    setPurchaseDate(existing.purchaseDate);
    setPrice(String(existing.price));
    setCurrency(existing.currency);
    setOrderRef(existing.orderReference ?? '');
    setPaymentNote(existing.paymentNote ?? '');
    setReceiptFileName(existing.receiptFileUrl ?? '');
    setLinkedApplianceIds(existing.linkedApplianceIds);
  }, [existing?.id]);

  const applyReceiptAsset = (fileName?: string, fileSize?: number) => {
    setErrorMsg('');
    const name = fileName?.trim() || 'receipt_scan.jpg';
    const check = validateReceiptUpload(name, fileSize);
    if (!check.valid) {
      setErrorMsg(check.error ?? 'Unsupported receipt file.');
      return;
    }
    setReceiptFileName(name);
    setSavedNotice(`Loaded ${name} for OCR review.`);
  };

  const handleOpenCamera = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA);
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        Alert.alert('Camera Permission', 'Please allow camera access to scan receipts.');
        return;
      }
    }
    const result = await launchCamera({ mediaType: 'photo', saveToPhotos: false });
    if (result.errorCode) {
      Alert.alert(
        'Camera Unavailable',
        'No hardware camera detected—choose a receipt photo from Gallery instead.',
      );
      return;
    }
    const asset = result.assets?.[0];
    if (asset) {
      applyReceiptAsset(asset.fileName, asset.fileSize);
    }
  };

  const handlePickReceipt = async () => {
    const result = await launchImageLibrary({ mediaType: 'photo', selectionLimit: 1 });
    const asset = result.assets?.[0];
    if (asset) {
      applyReceiptAsset(asset.fileName, asset.fileSize);
    }
  };

  const toggleLinkedAppliance = (applianceId: string) => {
    setLinkedApplianceIds((prev) =>
      prev.includes(applianceId) ? prev.filter((id) => id !== applianceId) : [...prev, applianceId],
    );
  };

  const handleConfirmSave = () => {
    setErrorMsg('');
    setSavedNotice('');
    if (!productName.trim() || !seller.trim()) {
      setErrorMsg('Product name and seller are required.');
      return;
    }
    const parsedPrice = Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setErrorMsg('Price must be a valid non-negative number.');
      return;
    }
    if (receiptFileName.trim()) {
      const check = validateReceiptUpload(receiptFileName.trim());
      if (!check.valid) {
        setErrorMsg(check.error ?? 'Unsupported receipt format (use PDF, JPG, PNG).');
        return;
      }
    }

    const payload = {
      householdId: 'hh-1',
      productName: productName.trim(),
      brand: brand.trim() || 'Generic',
      model: model.trim() || undefined,
      seller: seller.trim(),
      purchaseDate: purchaseDate.trim() || new Date().toISOString().slice(0, 10),
      price: parsedPrice,
      currency: currency.trim() || 'USD',
      orderReference: orderRef.trim() || undefined,
      paymentNote: paymentNote.trim() || undefined,
      receiptFileUrl: receiptFileName.trim() || undefined,
      linkedApplianceIds,
      archived: false,
    };

    if (existing) {
      updatePurchase(existing.id, payload);
      linkPurchaseToAppliances(existing.id, linkedApplianceIds);
      setSavedNotice('Purchase updated.');
    } else {
      addPurchase(payload);
      setSavedNotice('Purchase verified and saved.');
    }
    onSaved?.();
  };

  return {
    isEditing: Boolean(existing),
    appliances,
    productName,
    setProductName,
    brand,
    setBrand,
    model,
    setModel,
    seller,
    setSeller,
    purchaseDate,
    setPurchaseDate,
    price,
    setPrice,
    currency,
    setCurrency,
    orderRef,
    setOrderRef,
    paymentNote,
    setPaymentNote,
    receiptFileName,
    linkedApplianceIds,
    toggleLinkedAppliance,
    errorMsg,
    savedNotice,
    handleOpenCamera,
    handlePickReceipt,
    handleConfirmSave,
  };
}
