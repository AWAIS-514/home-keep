import React from 'react';
import { View } from 'react-native';

import {
  type Appliance,
  formatCurrency,
  formatShortDate,
  useHomeKeepDataStore,
} from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { ApplianceEmptyNote } from './appliance-empty-note.web';
import { useAppliancesWebChrome } from './components/web-chrome';

export function AppliancePurchases({ appliance }: { appliance: Appliance }): React.JSX.Element {
  const { WebLink, createLayoutStyles, useNavigation } = useAppliancesWebChrome();
  const layout = createLayoutStyles(usePalette());
  const { navigate } = useNavigation();
  const purchases = useHomeKeepDataStore((s) => s.purchases);
  const linked = purchases.filter((p) => p.linkedApplianceIds.includes(appliance.id));

  return (
    <View style={layout.card}>
      {linked.length === 0 ? (
        <ApplianceEmptyNote>No purchase is linked yet.</ApplianceEmptyNote>
      ) : null}
      {linked.map((purchase) => (
        <WebLink key={purchase.id} to={`/purchases/${purchase.id}`}>
          <AppCard style={layout.rowBetween}>
            <View style={layout.compactGap}>
              <AppText variant="bodyStrong">{purchase.productName}</AppText>
              <AppText variant="caption" tone="muted">
                {purchase.seller} • {formatShortDate(purchase.purchaseDate)}
                {purchase.archived ? ' • Archived' : ''}
              </AppText>
            </View>
            <AppText variant="bodyStrong" tone="copper">
              {formatCurrency(purchase.price, purchase.currency)}
            </AppText>
          </AppCard>
        </WebLink>
      ))}
      <AppButton
        label="Add a Purchase for This"
        variant="secondary"
        style={layout.startBtn}
        onPress={() => navigate(`/purchases/new?appliance=${encodeURIComponent(appliance.id)}`)}
      />
    </View>
  );
}
