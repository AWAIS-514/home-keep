import { useState } from 'react';

import {
  calculatePurchaseTotal,
  getPurchaseItems,
  getPurchaseReturn,
  getServiceErrorMessage,
  getTodayIso,
  isDemoUser,
  parseAmount,
  type Purchase,
  type PurchaseInput,
  useAuthStore,
  useHomeKeepDataStore,
} from '@homekeep/shared';

import { showToast } from '../../core/feedback';
import { toFileUpload } from '../../core/files';
import { useNavigation } from '../../core/navigation';
import { services, useServiceAction } from '../../core/services';
import { useHouseholdAccess } from '../sharing';

/** Value of the appliance choice that creates a profile instead of linking one. */
export const NEW_APPLIANCE = 'new';

export interface ItemDraft {
  id: string;
  name: string;
  brand: string;
  model: string;
  quantity: string;
  unitPrice: string;
  /** An appliance id, NEW_APPLIANCE, or empty when not linked. */
  link: string;
  category: string;
  room: string;
}

interface PurchaseDraft {
  seller: string;
  purchaseDate: string;
  currency: string;
  orderReference: string;
  paymentNote: string;
  extraCharges: string;
  discount: string;
  returnDeadline: string;
  returnPolicyNote: string;
}

let nextDraft = 1;
const createItem = (link: string = ''): ItemDraft => ({
  id: `line-${nextDraft++}`,
  name: '',
  brand: '',
  model: '',
  quantity: '1',
  unitPrice: '',
  link,
  category: '',
  room: '',
});

const toText = (amount?: number): string => (amount ? String(amount) : '');
const toOptionalAmount = (text: string): number | undefined =>
  text.trim() ? parseAmount(text) : undefined;

const SAMPLE_DRAFT: Partial<PurchaseDraft> = {
  seller: 'Sample Store',
  orderReference: 'SAMPLE-1001',
};

export function usePurchaseForm(purchase?: Purchase, onSaved?: () => void) {
  const { navigate, query } = useNavigation();
  const { appliances } = useHomeKeepDataStore();
  const { canEdit } = useHouseholdAccess();
  const user = useAuthStore((s) => s.user);
  const { run, errorMsg, isPending } = useServiceAction();

  const [draft, setDraft] = useState<PurchaseDraft>(() => {
    const returnWindow = purchase && getPurchaseReturn(purchase, appliances);
    return {
      seller: purchase?.seller ?? '',
      purchaseDate: purchase?.purchaseDate ?? '',
      currency: purchase?.currency ?? user?.preferredCurrency ?? 'USD',
      orderReference: purchase?.orderReference ?? '',
      paymentNote: purchase?.paymentNote ?? '',
      extraCharges: toText(purchase?.extraCharges),
      discount: toText(purchase?.discount),
      returnDeadline: returnWindow?.deadlineDate ?? '',
      returnPolicyNote: returnWindow?.sellerPolicyNote ?? '',
    };
  });
  const [items, setItems] = useState<ItemDraft[]>(() => {
    if (!purchase) {
      const linked = appliances.find((a) => a.id === query.get('appliance'));
      const first = createItem(linked?.id);
      return [
        linked ? { ...first, name: linked.name, brand: linked.brand, model: linked.model } : first,
      ];
    }
    return getPurchaseItems(purchase).map((item) => ({
      ...createItem(item.applianceId),
      id: item.id,
      name: item.name,
      brand: item.brand,
      model: item.model ?? '',
      quantity: String(item.quantity),
      unitPrice: String(item.unitPrice),
    }));
  });
  const [isPrivate, setIsPrivate] = useState(false);
  const [receipts, setReceipts] = useState<File[]>([]);

  const setField = (patch: Partial<PurchaseDraft>) =>
    setDraft((current) => ({ ...current, ...patch }));
  const updateItem = (id: string, patch: Partial<ItemDraft>) =>
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  const addItem = () => setItems((current) => [...current, createItem()]);
  const removeItem = (id: string) =>
    setItems((current) => current.filter((item) => item.id !== id));

  const total = calculatePurchaseTotal({
    items: items.map((item) => ({
      quantity: Number(item.quantity) || 0,
      unitPrice: parseAmount(item.unitPrice) || 0,
    })),
    extraCharges: toOptionalAmount(draft.extraCharges) || 0,
    discount: toOptionalAmount(draft.discount) || 0,
  });

  const toInput = (): PurchaseInput => ({
    seller: draft.seller,
    purchaseDate: draft.purchaseDate,
    currency: draft.currency,
    orderReference: draft.orderReference.trim() || undefined,
    paymentNote: draft.paymentNote.trim() || undefined,
    extraCharges: toOptionalAmount(draft.extraCharges),
    discount: toOptionalAmount(draft.discount),
    returnDeadline: draft.returnDeadline || undefined,
    returnPolicyNote: draft.returnPolicyNote.trim() || undefined,
    items: items.map((item) => ({
      id: item.id,
      name: item.name,
      brand: item.brand,
      model: item.model.trim() || undefined,
      quantity: item.quantity.trim() ? Number(item.quantity) : Number.NaN,
      unitPrice: parseAmount(item.unitPrice),
      applianceId: item.link && item.link !== NEW_APPLIANCE ? item.link : undefined,
      newAppliance:
        item.link === NEW_APPLIANCE
          ? { category: item.category, roomLocation: item.room }
          : undefined,
    })),
  });

  const uploadReceipts = async (saved: Purchase): Promise<void> => {
    for (const file of receipts) {
      await services.documents.upload(
        { title: file.name, type: 'receipt', purchaseId: saved.id },
        await toFileUpload(file),
      );
    }
  };

  const handleSave = () =>
    run(async () => {
      if (purchase) {
        await services.purchases.update(purchase.id, toInput());
        showToast('Purchase updated.');
        if (onSaved) onSaved();
        else navigate(`/purchases/${purchase.id}`);
        return;
      }
      // Checked first, so a bad file is reported while the form can still be corrected.
      for (const file of receipts) await toFileUpload(file);
      const saved = await services.purchases.create({ ...toInput(), isPrivate });
      try {
        await uploadReceipts(saved);
        showToast('Purchase saved.');
      } catch (error) {
        // The purchase exists now, so the person is sent to it rather than saving it twice.
        showToast(`Purchase saved, but a receipt was not: ${getServiceErrorMessage(error)}`);
      }
      if (onSaved) onSaved();
      else navigate(`/purchases/${saved.id}`, { replace: true });
    });

  // Stands in for receipt reading, and only where the data is already fictional.
  const canUseSample = !purchase && isDemoUser(user?.id ?? '');
  const handleUseSample = () => {
    setField({ ...SAMPLE_DRAFT, purchaseDate: getTodayIso() });
    setItems([
      {
        ...createItem(NEW_APPLIANCE),
        name: 'Sample Countertop Microwave',
        brand: 'Sample Brand',
        model: 'SM-100',
        unitPrice: '129.99',
        category: 'Microwave',
        room: 'Kitchen',
      },
    ]);
  };

  return {
    // A purchase changes the appliances it is linked to, so only those are offered.
    appliances: appliances.filter((a) => canEdit(a) || purchase?.linkedApplianceIds.includes(a.id)),
    isPrivate,
    setIsPrivate,
    draft,
    setField,
    items,
    updateItem,
    addItem,
    removeItem,
    receipts,
    addReceipts: (files: File[]) => setReceipts((current) => [...current, ...files]),
    removeReceipt: (index: number) =>
      setReceipts((current) => current.filter((_, i) => i !== index)),
    total,
    errorMsg,
    isPending,
    handleSave,
    canUseSample,
    handleUseSample,
  };
}
