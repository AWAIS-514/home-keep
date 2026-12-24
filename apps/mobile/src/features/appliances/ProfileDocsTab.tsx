import React from 'react';
import { View } from 'react-native';

import { AppCard, AppText, usePalette } from '@homekeep/ui';

import { createApplianceStyles } from './appliances.styles';
import type { useApplianceProfile } from './useApplianceProfile';

export function ProfileDocsTab({
  vm,
}: {
  vm: ReturnType<typeof useApplianceProfile>;
}): React.JSX.Element {
  const palette = usePalette();
  const styles = createApplianceStyles(palette);

  return (
    <View style={styles.section}>
      {vm.applianceDocs.length === 0 ? (
        <AppCard>
          <AppText variant="caption" tone="muted">
            No documents attached yet.
          </AppText>
        </AppCard>
      ) : (
        vm.applianceDocs.map((doc) => (
          <AppCard key={doc.id} style={styles.card}>
            <AppText variant="bodyStrong">{doc.title}</AppText>
            <AppText variant="caption" tone="muted">
              {doc.isPublicManualLink ? 'Public Manufacturer Manual' : 'Private Uploaded File'}
            </AppText>
          </AppCard>
        ))
      )}
    </View>
  );
}
