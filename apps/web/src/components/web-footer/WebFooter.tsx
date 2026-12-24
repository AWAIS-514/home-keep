import React from 'react';
import { View } from 'react-native';

import { useAuthStore } from '@homekeep/shared';
import { AppText, usePalette } from '@homekeep/ui';

import { WebLink } from '../web-link';
import { BrandMark } from '../web-sidebar';
import { createWebFooterStyles } from './web-footer.styles';

export function WebFooter(): React.JSX.Element {
  const palette = usePalette();
  const styles = createWebFooterStyles(palette);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  // The side navigation already links to every page of the household.
  if (isAuthenticated) {
    return (
      <View style={styles.slim}>
        <AppText variant="caption" tone="muted">
          © 2026 HomeKeep
        </AppText>
        <AppText variant="caption" tone="muted">
          Totals reflect the records you entered.
        </AppText>
      </View>
    );
  }

  return (
    <View style={styles.footer}>
      <View style={styles.footerInner}>
        <View style={styles.footerCol}>
          <View style={styles.brandBtn}>
            <View style={styles.brandMark}>
              <BrandMark />
            </View>
            <AppText variant="titleSm">HomeKeep</AppText>
          </View>
          <AppText variant="caption" tone="muted">
            One calm digital home for receipts, warranties, return deadlines, maintenance schedules,
            and safe appliance troubleshooting.
          </AppText>
        </View>

        <View style={styles.linkCol}>
          <AppText variant="caption" tone="muted">
            Public Tools
          </AppText>
          <View style={styles.footerLinkList}>
            <WebLink to="/decoder">
              <AppText variant="body">Error Code Decoder</AppText>
            </WebLink>
            <WebLink to="/decoder/samsung">
              <AppText variant="body">Samsung Codes</AppText>
            </WebLink>
            <WebLink to="/decoder/bosch">
              <AppText variant="body">Bosch Codes</AppText>
            </WebLink>
            <WebLink to="/documents">
              <AppText variant="body">Manufacturer Manuals</AppText>
            </WebLink>
          </View>
        </View>

        <View style={styles.linkCol}>
          <AppText variant="caption" tone="muted">
            Household Vault
          </AppText>
          <View style={styles.footerLinkList}>
            <WebLink to="/">
              <AppText variant="body">Home Overview</AppText>
            </WebLink>
            <WebLink to="/appliances">
              <AppText variant="body">Appliances & Warranties</AppText>
            </WebLink>
            <WebLink to="/purchases">
              <AppText variant="body">Purchases & Receipts</AppText>
            </WebLink>
            <WebLink to="/reports">
              <AppText variant="body">Care & Spend Reports</AppText>
            </WebLink>
          </View>
        </View>

        <View style={styles.footerCol}>
          <AppText variant="caption" tone="muted">
            Safety & Trust
          </AppText>
          <AppText variant="caption" tone="muted">
            Troubleshooting guidance distinguishes safe user checks from tasks requiring a qualified
            technician. Expense totals reflect user-entered records.
          </AppText>
        </View>
      </View>

      <View style={styles.footerBottom}>
        <AppText variant="caption" tone="muted" style={styles.footerCopyright}>
          © 2026 HomeKeep. All rights reserved.
        </AppText>
      </View>
    </View>
  );
}
