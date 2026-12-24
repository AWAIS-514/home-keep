import React from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SegmentedToggle, usePalette } from '@homekeep/ui';

import { createScreenStyles } from '../../styles/screen.styles';
import type { AdminTab } from './admin.types';
import { AdminAuditTab } from './AdminAuditTab';
import { AdminCatalogTab } from './AdminCatalogTab';
import { AdminDecoderTab } from './AdminDecoderTab';
import { useAdminConsole } from './useAdminConsole';

export function AdminConsoleScreen(): React.JSX.Element {
  const palette = usePalette();
  const styles = createScreenStyles(palette);
  const vm = useAdminConsole();

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <SegmentedToggle<AdminTab>
          value={vm.tab}
          onChange={vm.setTab}
          options={[
            { value: 'catalog', label: 'Catalog' },
            { value: 'decoder', label: `KB (${vm.errorCodes.length})` },
            { value: 'audit', label: `Audit (${vm.auditLogs.length})` },
          ]}
        />

        {vm.tab === 'catalog' ? <AdminCatalogTab vm={vm} /> : null}
        {vm.tab === 'decoder' ? <AdminDecoderTab vm={vm} /> : null}
        {vm.tab === 'audit' ? <AdminAuditTab vm={vm} /> : null}
      </ScrollView>
    </SafeAreaView>
  );
}
