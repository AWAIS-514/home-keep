import React from 'react';
import { View } from 'react-native';

import { formatShortDate } from '@homekeep/shared';
import { AppCard, AppText, usePalette } from '@homekeep/ui';

import { createScreenStyles } from '../../styles/screen.styles';
import type { useAdminConsole } from './useAdminConsole';

export function AdminAuditTab({
  vm,
}: {
  vm: ReturnType<typeof useAdminConsole>;
}): React.JSX.Element {
  const palette = usePalette();
  const styles = createScreenStyles(palette);

  return (
    <>
      {vm.auditLogs.map((log) => (
        <AppCard key={log.id} style={styles.compactCard}>
          <View style={styles.rowBetween}>
            <AppText variant="bodyStrong">{log.action}</AppText>
            <AppText variant="caption" tone="muted">
              {formatShortDate(log.timestamp)}
            </AppText>
          </View>
          <AppText variant="caption" tone="muted">
            {log.actor} • {log.target}
          </AppText>
        </AppCard>
      ))}
    </>
  );
}
