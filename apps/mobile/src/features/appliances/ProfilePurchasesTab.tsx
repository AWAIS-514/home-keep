import React from 'react';
import { View } from 'react-native';

import { formatCurrency, formatShortDate } from '@homekeep/shared';
import { AppCard, AppText, usePalette } from '@homekeep/ui';

import { createApplianceStyles } from './appliances.styles';
import type { useApplianceProfile } from './useApplianceProfile';

export function ProfilePurchasesTab({
  vm,
}: {
  vm: ReturnType<typeof useApplianceProfile>;
}): React.JSX.Element {
  const palette = usePalette();
  const styles = createApplianceStyles(palette);

  return (
    <View style={styles.section}>
      {vm.appliancePurchases.length === 0 ? (
        <AppCard>
          <AppText variant="caption" tone="muted">
            No purchase records linked yet. Link purchases in the Receipts tab.
          </AppText>
        </AppCard>
      ) : (
        vm.appliancePurchases.map((pur) => (
          <AppCard key={pur.id} style={styles.card}>
            <View style={styles.rowBetween}>
              <AppText variant="bodyStrong">{pur.productName}</AppText>
              <AppText variant="bodyStrong" tone="copper">
                {formatCurrency(pur.price, pur.currency)}
              </AppText>
            </View>
            <AppText variant="caption" tone="muted">
              {pur.seller} • {formatShortDate(pur.purchaseDate)}
              {pur.receiptFileUrl ? ` • ${pur.receiptFileUrl}` : ''}
            </AppText>
          </AppCard>
        ))
      )}
    </View>
  );
}
