import React, { useState } from 'react';
import { View } from 'react-native';

import { formatCurrency, formatShortDate, type Purchase } from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import type { PurchaseFilter } from './types/purchase-form.types';
import { PurchaseFormView } from './purchase-form-view.web';
import { usePurchasesWebChrome } from './components/web-chrome';
import { usePurchasesView } from './use-purchases-view';

export function PurchasesView(): React.JSX.Element {
  const {
    ChoicePills,
    DataTable,
    Dialog,
    PageHeader,
    StateMessage,
    TextField,
    WebLink,
    createLayoutStyles,
  } = usePurchasesWebChrome();
  const layout = createLayoutStyles(usePalette());
  const vm = usePurchasesView();
  const [showAddModal, setShowAddModal] = useState(false);
  const addPurchase = () => setShowAddModal(true);

  const columns: readonly any[] = [
    {
      key: 'item',
      header: 'Purchase',
      sortable: true,
      render: (p: Purchase) => (
        <WebLink to={`/purchases/${p.id}`}>
          <AppText variant="bodyStrong">{p.productName}</AppText>
        </WebLink>
      ),
    },
    { key: 'seller', header: 'Seller', sortable: true, render: (p: Purchase) => p.seller },
    {
      key: 'date',
      header: 'Date',
      sortable: true,
      render: (p: Purchase) => <AppText variant="mono">{formatShortDate(p.purchaseDate)}</AppText>,
    },
    {
      key: 'total',
      header: 'Total',
      align: 'end',
      sortable: true,
      render: (p: Purchase) => (
        <AppText variant="bodyStrong">{formatCurrency(p.price, p.currency)}</AppText>
      ),
    },
  ];

  return (
    <View style={layout.section}>
      <PageHeader eyebrow="Proof of purchase" title="Purchases & Receipts">
        <AppButton label="Add Purchase" onPress={addPurchase} />
        {vm.visible.length ? (
          <AppButton label="Export CSV" variant="secondary" onPress={vm.handleExport} />
        ) : null}
      </PageHeader>
      {!vm.hasPurchases ? (
        <StateMessage
          title="No purchases yet"
          message="Save a purchase with its receipt to track its return deadline and warranty."
          actionLabel="Add Your First Purchase"
          onAction={addPurchase}
        />
      ) : (
        <AppCard padded={false} style={{ overflow: 'hidden' }}>
          <div className="hk-toolbar hk-card-bar">
            <ChoicePills
              label="Show purchases"
              options={[
                { value: 'active', label: 'Active' },
                { value: 'archived', label: 'Archived' },
              ]}
              value={vm.filter}
              onChange={(filter: string) => vm.setFilter(filter as PurchaseFilter)}
            />
            <div className="hk-field-narrow">
              <TextField
                label="Search purchases"
                type="search"
                placeholder="Item, brand, seller or order"
                value={vm.query}
                onChange={vm.setQuery}
              />
            </div>
          </div>
          {vm.visible.length ? (
            <DataTable
              caption="Purchases"
              columns={columns}
              rows={vm.visible}
              getRowKey={(p: Purchase) => p.id}
              sort={vm.sort}
              onSortChange={vm.setSort}
            />
          ) : (
            <AppText variant="body" tone="muted" style={layout.listRow}>
              {vm.query.trim()
                ? 'No purchase matches this search.'
                : vm.filter === 'archived'
                  ? 'Nothing is archived.'
                  : 'Every purchase is archived.'}
            </AppText>
          )}
        </AppCard>
      )}
      {showAddModal ? (
        <Dialog title="Add Purchase" onClose={() => setShowAddModal(false)}>
          <PurchaseFormView
            inModal
            onSaved={() => setShowAddModal(false)}
            onCancel={() => setShowAddModal(false)}
          />
        </Dialog>
      ) : null}
    </View>
  );
}
