import { useEffect, useState } from 'react';

import {
  type FileUpload,
  getServiceErrorMessage,
  getTodayIso,
  type HomeKeepServices,
  useAuthStore,
  useHomeKeepDataStore,
  validateReceiptUpload,
} from '@homekeep/shared';

import type { ServiceRun } from '../../service-run.types';
import { toMobilePurchaseInput } from '../helpers/to-mobile-purchase-input.helper';

export function useScanReceipt(
  services: HomeKeepServices,
  run: ServiceRun,
  purchaseId?: string,
  onSaved?: () => void,
) {
  const purchases = useHomeKeepDataStore((s) => s.purchases);
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const user = useAuthStore((s) => s.user);

  const existing = purchaseId ? purchases.find((p) => p.id === purchaseId) : undefined;

  const [productName, setProductName] = useState(
    existing?.productName ?? 'Bosch 800 Series Dishwasher',
  );
  const [brand, setBrand] = useState(existing?.brand ?? 'Bosch');
  const [model, setModel] = useState(existing?.model ?? 'SHPM88Z75N');
  const [seller, setSeller] = useState(existing?.seller ?? 'Best Buy');
  const [purchaseDate, setPurchaseDate] = useState(existing?.purchaseDate ?? getTodayIso());
  const [price, setPrice] = useState(existing ? String(existing.price) : '1199.00');
  const [currency, setCurrency] = useState(existing?.currency ?? user?.preferredCurrency ?? 'USD');
  const [orderRef, setOrderRef] = useState(existing?.orderReference ?? '');
  const [paymentNote, setPaymentNote] = useState(existing?.paymentNote ?? '');
  const [receiptFileName, setReceiptFileName] = useState(
    existing?.receiptFileUrl ?? 'receipt_scan.jpg',
  );
  const [receiptUpload, setReceiptUpload] = useState<FileUpload | null>(null);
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
    setReceiptUpload(null);
    setLinkedApplianceIds(existing.linkedApplianceIds);
  }, [existing?.id]);

  const attachReceipt = (file: FileUpload) => {
    setErrorMsg('');
    const check = validateReceiptUpload(file.name, file.content.byteLength);
    if (!check.valid) {
      setErrorMsg(check.error ?? 'Unsupported receipt file.');
      return;
    }
    setReceiptUpload(file);
    setReceiptFileName(file.name);
    setSavedNotice(`Loaded ${file.name} for OCR review.`);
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

    void run(async () => {
      const input = toMobilePurchaseInput({
        productName,
        brand,
        model,
        seller,
        purchaseDate: purchaseDate.trim() || getTodayIso(),
        price: parsedPrice,
        currency,
        orderReference: orderRef,
        paymentNote,
        linkedApplianceIds,
      });

      let savedId = existing?.id;
      if (existing) {
        await services.purchases.update(existing.id, input);
        setSavedNotice('Purchase updated.');
      } else {
        savedId = (await services.purchases.create(input)).id;
        setSavedNotice('Purchase verified and saved.');
      }

      if (receiptUpload && savedId) {
        try {
          await services.documents.upload(
            { title: receiptUpload.name, type: 'receipt', purchaseId: savedId },
            receiptUpload,
          );
        } catch (error) {
          setErrorMsg(`Purchase saved, but the receipt was not: ${getServiceErrorMessage(error)}`);
          return;
        }
      }
      onSaved?.();
    }).then((ok) => {
      if (!ok) setErrorMsg('Could not save this purchase.');
    });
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
    attachReceipt,
    linkedApplianceIds,
    toggleLinkedAppliance,
    errorMsg,
    savedNotice,
    handleConfirmSave,
  };
}
