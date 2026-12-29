import React from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import {
  AppButton,
  AppCard,
  AppText,
  StatusPill,
  usePalette,
} from '@homekeep/ui';

import type { RootStackParamList } from '../../navigation/types';
import { createPurchasesStyles } from './purchases.styles';
import { useScanReceipt } from './useScanReceipt';

type Props = NativeStackScreenProps<RootStackParamList, 'ScanReceipt'>;

export function ScanReceiptScreen({
  route,
  navigation,
}: Props): React.JSX.Element {
  const palette = usePalette();
  const styles = createPurchasesStyles(palette);
  const vm = useScanReceipt(route.params?.purchaseId, () =>
    navigation.goBack(),
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.scanScroll}
        showsVerticalScrollIndicator={false}
      >
        <AppCard variant="obsidian" style={styles.scanCard}>
          <AppText variant="bodyStrong" tone="inverse">
            Scan or Upload Receipt
          </AppText>
          <AppText variant="caption" tone="inverseMuted">
            PDF, JPG, or PNG (max 10 MB) •{' '}
            {vm.receiptFileName || 'No file attached'}
          </AppText>
          <View style={styles.row}>
            <View style={styles.flexOne}>
              <AppButton
                label="Camera"
                variant="primary"
                onPress={vm.handleOpenCamera}
              />
            </View>
            <View style={styles.flexOne}>
              <AppButton
                label="Gallery"
                variant="secondary"
                onPress={vm.handlePickReceipt}
              />
            </View>
          </View>
        </AppCard>

        <AppCard style={styles.formCard}>
          <View style={styles.rowBetween}>
            <AppText variant="bodyStrong">
              {vm.isEditing ? 'Edit Purchase' : 'Extracted Receipt Details'}
            </AppText>
            <StatusPill
              label={vm.savedNotice ? 'Saved' : 'Review'}
              tone={vm.savedNotice ? 'sage' : 'copper'}
            />
          </View>

          <TextInput
            value={vm.productName}
            onChangeText={vm.setProductName}
            placeholder="Product Name"
            placeholderTextColor={palette.muted}
            style={styles.input}
          />

          <View style={styles.row}>
            <TextInput
              value={vm.brand}
              onChangeText={vm.setBrand}
              placeholder="Brand"
              placeholderTextColor={palette.muted}
              style={[styles.input, styles.flexOne]}
            />
            <TextInput
              value={vm.model}
              onChangeText={vm.setModel}
              placeholder="Model"
              placeholderTextColor={palette.muted}
              style={[styles.input, styles.flexOne]}
            />
          </View>

          <View style={styles.row}>
            <TextInput
              value={vm.seller}
              onChangeText={vm.setSeller}
              placeholder="Seller"
              placeholderTextColor={palette.muted}
              style={[styles.input, styles.flexOne]}
            />
            <TextInput
              value={vm.price}
              onChangeText={vm.setPrice}
              placeholder="Price"
              keyboardType="decimal-pad"
              placeholderTextColor={palette.muted}
              style={[styles.input, styles.flexOne]}
            />
          </View>

          <View style={styles.row}>
            <TextInput
              value={vm.purchaseDate}
              onChangeText={vm.setPurchaseDate}
              placeholder="Date YYYY-MM-DD"
              placeholderTextColor={palette.muted}
              style={[styles.input, styles.flexOne]}
            />
            <TextInput
              value={vm.currency}
              onChangeText={vm.setCurrency}
              placeholder="Currency"
              placeholderTextColor={palette.muted}
              style={[styles.input, styles.flexOne]}
            />
          </View>

          <View style={styles.row}>
            <TextInput
              value={vm.orderRef}
              onChangeText={vm.setOrderRef}
              placeholder="Order Ref"
              placeholderTextColor={palette.muted}
              style={[styles.input, styles.flexOne]}
            />
            <TextInput
              value={vm.paymentNote}
              onChangeText={vm.setPaymentNote}
              placeholder="Payment Note"
              placeholderTextColor={palette.muted}
              style={[styles.input, styles.flexOne]}
            />
          </View>

          <View style={styles.field}>
            <AppText variant="caption" tone="muted">
              Link to Appliance
            </AppText>
            <View style={styles.wrapRow}>
              {vm.appliances.map(app => {
                const linked = vm.linkedApplianceIds.includes(app.id);
                return (
                  <Pressable
                    key={app.id}
                    onPress={() => vm.toggleLinkedAppliance(app.id)}
                  >
                    <StatusPill
                      label={app.name}
                      tone={linked ? 'sage' : 'neutral'}
                    />
                  </Pressable>
                );
              })}
            </View>
          </View>

          {vm.errorMsg ? (
            <AppText variant="caption" tone="danger">
              {vm.errorMsg}
            </AppText>
          ) : null}

          <AppButton
            label={vm.isEditing ? 'Save Changes' : 'Confirm & Save Purchase'}
            variant="obsidian"
            onPress={vm.handleConfirmSave}
          />
        </AppCard>
      </ScrollView>
    </SafeAreaView>
  );
}
