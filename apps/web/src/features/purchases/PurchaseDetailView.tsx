import React from 'react';
import { View } from 'react-native';

import {
  computeReturnWindowState,
  formatCurrency,
  formatShortDate,
  getPurchaseItems,
  getPurchaseReturn,
  type PurchaseItem,
  useHomeKeepDataStore,
} from '@homekeep/shared';
import { AppButton, AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import {
  DataTable,
  DetailList,
  FormError,
  PageHeader,
  SectionCard,
  type TableColumn,
  WebLink,
} from '../../components';
import { showToast } from '../../core/feedback';
import { useNavigation } from '../../core/navigation';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { RETURN_STATE_LABELS } from '../appliances/applianceOptions';
import { AddDocumentCard, DocumentList } from '../documents';
import { NotFoundView } from '../not-found';
import { SharingControls, useHouseholdAccess } from '../sharing';

export function PurchaseDetailView({ purchaseId }: { purchaseId?: string }): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { navigate } = useNavigation();
  const { purchases, appliances, documents } = useHomeKeepDataStore();
  const { run, errorMsg, isPending } = useServiceAction();
  const { canEdit } = useHouseholdAccess();
  const purchase = purchases.find((p) => p.id === purchaseId);

  if (!purchase) {
    return (
      <NotFoundView
        title="Purchase not found"
        message="It may belong to another household."
        actionLabel="Back to Purchases"
        actionPath="/purchases"
      />
    );
  }

  const { currency } = purchase;
  const returnWindow = getPurchaseReturn(purchase, appliances);
  const returnState = returnWindow && computeReturnWindowState(returnWindow.deadlineDate);
  const files = documents.filter((d) => d.purchaseId === purchase.id);

  const columns: TableColumn<PurchaseItem>[] = [
    {
      key: 'item',
      header: 'Item',
      render: (item) => [item.name, item.brand, item.model].filter(Boolean).join(' • '),
    },
    {
      key: 'appliance',
      header: 'Appliance',
      render: (item) => {
        const appliance = appliances.find((a) => a.id === item.applianceId);
        return appliance ? (
          <WebLink to={`/appliances/${appliance.id}`}>
            <AppText variant="bodyStrong" tone="copper">
              {appliance.name}
            </AppText>
          </WebLink>
        ) : (
          '—'
        );
      },
    },
    { key: 'quantity', header: 'Quantity', align: 'end', render: (item) => item.quantity },
    {
      key: 'price',
      header: 'Price',
      align: 'end',
      render: (item) => formatCurrency(item.unitPrice * item.quantity, currency),
    },
  ];

  const handleArchive = async () => {
    const action = purchase.archived ? services.purchases.restore : services.purchases.archive;
    const done = await run(() => action(purchase.id));
    if (done) showToast(purchase.archived ? 'Purchase restored.' : 'Purchase archived.');
  };

  return (
    <View style={layout.section}>
      <PageHeader
        title={purchase.productName}
        description={`${purchase.seller} • ${formatShortDate(purchase.purchaseDate)}`}
        back={{ to: '/purchases', label: 'Purchases' }}
      >
        {canEdit(purchase) ? (
          <>
            <AppButton
              label="Edit"
              variant="secondary"
              onPress={() => navigate(`/purchases/${purchase.id}/edit`)}
            />
            <AppButton
              label={purchase.archived ? 'Restore' : 'Archive'}
              variant="secondary"
              loading={isPending}
              onPress={handleArchive}
            />
          </>
        ) : null}
      </PageHeader>
      <FormError message={errorMsg} />
      {purchase.archived ? (
        <AppCard variant="subtle">
          <AppText variant="body">
            This purchase is archived. It is hidden from your list, and items not linked to an
            appliance are left out of totals.
          </AppText>
        </AppCard>
      ) : null}

      <div className="hk-split">
        <div>
          <SectionCard title="Items">
            <DataTable
              caption="Items in this purchase"
              columns={columns}
              rows={getPurchaseItems(purchase)}
              getRowKey={(item) => item.id}
            />
          </SectionCard>
          <AppText variant="titleMd" role="heading" aria-level={2}>
            Receipts and documents
          </AppText>
          {files.length ? (
            <DocumentList documents={files} />
          ) : (
            <AppText variant="body" tone="muted">
              No receipt is attached yet.
            </AppText>
          )}
          <AddDocumentCard purchaseId={purchase.id} />
        </div>
        <div>
          <AppCard style={layout.formCard}>
            <AppText variant="titleSm" role="heading" aria-level={2}>
              Summary
            </AppText>
            <DetailList
              rows={[
                [
                  'Tax, delivery and other charges',
                  purchase.extraCharges
                    ? formatCurrency(purchase.extraCharges, currency)
                    : undefined,
                ],
                [
                  'Discount',
                  purchase.discount ? `−${formatCurrency(purchase.discount, currency)}` : undefined,
                ],
                ['Total', formatCurrency(purchase.price, currency)],
                ['Order reference', purchase.orderReference],
                ['Payment note', purchase.paymentNote],
              ]}
            />
            <SharingControls kind="purchases" record={purchase} name={purchase.productName} />
          </AppCard>

          <AppCard style={layout.formCard}>
            <View style={layout.rowBetween}>
              <AppText variant="titleSm">Return deadline</AppText>
              {returnState ? (
                <StatusPill
                  label={RETURN_STATE_LABELS[returnState]}
                  tone={returnState === 'closing_soon' ? 'copper' : 'neutral'}
                />
              ) : null}
            </View>
            {returnWindow ? (
              <DetailList
                rows={[
                  ['Last day to return', formatShortDate(returnWindow.deadlineDate)],
                  ['Policy note', returnWindow.sellerPolicyNote],
                ]}
              />
            ) : (
              <AppText variant="body" tone="muted">
                {canEdit(purchase)
                  ? 'None recorded. Choose Edit to add the seller’s deadline.'
                  : 'None recorded.'}
              </AppText>
            )}
          </AppCard>
        </div>
      </div>
    </View>
  );
}
