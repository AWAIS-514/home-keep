import React, { useMemo } from 'react';
import { View } from 'react-native';

import {
  formatCurrency,
  type Purchase,
  UPLOAD_ACCEPT,
  useHomeKeepDataStore,
} from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import {
  DateField,
  FileField,
  FormError,
  PageHeader,
  SelectField,
  TextField,
} from '../../components';
import { useNavigation } from '../../core/navigation';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { getCurrencyOptions } from '../account';
import { NotFoundView } from '../not-found';
import { PrivateField, ReadOnlyView, useHouseholdAccess } from '../sharing';
import { PurchaseItemFields } from './PurchaseItemFields';
import { usePurchaseForm } from './usePurchaseForm';

export function PurchaseFormView({
  purchaseId,
  inModal,
  onSaved,
  onCancel,
}: {
  purchaseId?: string;
  inModal?: boolean;
  onSaved?: () => void;
  onCancel?: () => void;
}): React.JSX.Element {
  const { canEdit } = useHouseholdAccess();
  const purchase = useHomeKeepDataStore((s) => s.purchases.find((p) => p.id === purchaseId));
  if (purchaseId && !purchase) {
    return (
      <NotFoundView
        title="Purchase not found"
        message="It may belong to another household."
        actionLabel="Back to Purchases"
        actionPath="/purchases"
      />
    );
  }
  if (purchase && !canEdit(purchase)) {
    return <ReadOnlyView backPath={`/purchases/${purchase.id}`} />;
  }
  return (
    <PurchaseForm
      key={purchaseId ?? 'new'}
      purchase={purchase}
      inModal={inModal}
      onSaved={onSaved}
      onCancel={onCancel}
    />
  );
}

function PurchaseForm({
  purchase,
  inModal,
  onSaved,
  onCancel,
}: {
  purchase?: Purchase;
  inModal?: boolean;
  onSaved?: () => void;
  onCancel?: () => void;
}): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { navigate } = useNavigation();
  const vm = usePurchaseForm(purchase, onSaved);
  const currencies = useMemo(getCurrencyOptions, []);
  const backPath = purchase ? `/purchases/${purchase.id}` : '/purchases';

  return (
    <View style={inModal ? layout.section : [layout.section, layout.formPage]}>
      {!inModal ? (
        <PageHeader
          title={purchase ? 'Edit Purchase' : 'Add Purchase'}
          back={{ to: backPath, label: purchase ? purchase.productName : 'Purchases' }}
        >
          {vm.canUseSample ? (
          <AppButton
            label="Fill With Sample Details"
            variant="secondary"
            onPress={vm.handleUseSample}
          />
        ) : null}
      </PageHeader>
      ) : null}

      {!purchase ? (
        <AppCard style={layout.formCard}>
          <AppText variant="titleSm">Receipt</AppText>
          <AppText variant="caption" tone="muted">
            Receipts are not read automatically yet, so type the details below.
          </AppText>
          <FileField
            label="Receipt files"
            multiple
            accept={UPLOAD_ACCEPT}
            hint="PDF, JPG or PNG, up to 10 MB each"
            onSelect={vm.addReceipts}
          />
          {vm.receipts.map((file, index) => (
            <View key={`${file.name}-${index}`} style={layout.rowBetween}>
              <AppText variant="body">{file.name}</AppText>
              <AppButton
                label="Remove"
                accessibilityLabel={`Remove ${file.name}`}
                variant="ghost"
                onPress={() => vm.removeReceipt(index)}
              />
            </View>
          ))}
        </AppCard>
      ) : null}

      <AppCard style={layout.formCard}>
        <AppText variant="titleSm">Purchase details</AppText>
        <div className="hk-form">
          <TextField
            label="Seller"
            required
            value={vm.draft.seller}
            onChange={(seller) => vm.setField({ seller })}
          />
          <DateField
            label="Purchase date"
            required
            value={vm.draft.purchaseDate}
            onChange={(purchaseDate) => vm.setField({ purchaseDate })}
          />
          <SelectField
            label="Currency"
            required
            options={currencies}
            value={vm.draft.currency}
            onChange={(currency) => vm.setField({ currency })}
          />
          <TextField
            label="Order reference"
            value={vm.draft.orderReference}
            onChange={(orderReference) => vm.setField({ orderReference })}
          />
          <TextField
            label="Payment note"
            hint="Never a full card number"
            placeholder="Card ending 4421"
            value={vm.draft.paymentNote}
            onChange={(paymentNote) => vm.setField({ paymentNote })}
          />
        </div>
      </AppCard>

      <AppCard style={layout.formCard}>
        <AppText variant="titleSm">Items</AppText>
        {vm.items.map((item, index) => (
          <PurchaseItemFields
            key={item.id}
            item={item}
            position={index + 1}
            appliances={vm.appliances}
            onChange={(patch) => vm.updateItem(item.id, patch)}
            onRemove={vm.items.length > 1 ? () => vm.removeItem(item.id) : undefined}
          />
        ))}
        <AppButton
          label="Add Another Item"
          variant="secondary"
          style={layout.startBtn}
          onPress={vm.addItem}
        />
        <div className="hk-form">
          <TextField
            label="Tax, delivery and other charges"
            inputMode="decimal"
            value={vm.draft.extraCharges}
            onChange={(extraCharges) => vm.setField({ extraCharges })}
          />
          <TextField
            label="Discount"
            inputMode="decimal"
            value={vm.draft.discount}
            onChange={(discount) => vm.setField({ discount })}
          />
        </div>
        <View style={layout.rowBetween}>
          <AppText variant="titleSm">Total</AppText>
          <AppText variant="titleSm" tone="copper">
            {formatCurrency(vm.total, vm.draft.currency)}
          </AppText>
        </View>
      </AppCard>

      <AppCard style={layout.formCard}>
        <AppText variant="titleSm">Return deadline</AppText>
        <AppText variant="caption" tone="muted">
          Set by the seller. It is tracked apart from the warranty.
        </AppText>
        <div className="hk-form">
          <DateField
            label="Last day to return"
            min={vm.draft.purchaseDate || undefined}
            value={vm.draft.returnDeadline}
            onChange={(returnDeadline) => vm.setField({ returnDeadline })}
          />
          <TextField
            label="Return policy note"
            placeholder="Unopened items only"
            value={vm.draft.returnPolicyNote}
            onChange={(returnPolicyNote) => vm.setField({ returnPolicyNote })}
          />
        </div>
      </AppCard>

      {!purchase ? <PrivateField checked={vm.isPrivate} onChange={vm.setIsPrivate} /> : null}
      <FormError message={vm.errorMsg} />
      <View style={layout.linkRow}>
        <AppButton
          label={purchase ? 'Save Changes' : 'Save Purchase'}
          loading={vm.isPending}
          onPress={vm.handleSave}
        />
        <AppButton
          label="Cancel"
          variant="secondary"
          onPress={() => (onCancel ? onCancel() : navigate(backPath))}
        />
      </View>
    </View>
  );
}
