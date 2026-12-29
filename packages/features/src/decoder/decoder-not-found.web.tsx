import React, { useState } from 'react';
import { View } from 'react-native';

import { isSameText, useHomeKeepDataStore } from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { useDecoderWebChrome } from './components/web-chrome';
import { DecoderBreadcrumbs, DecoderEntryLinks } from './decoder-parts.web';

export function DecoderNotFound({
  brand,
  code,
}: {
  brand: string;
  code?: string;
}): React.JSX.Element {
  const chrome = useDecoderWebChrome();
  const layout = chrome.createLayoutStyles(usePalette());
  const { query, navigate } = chrome.useNavigation();
  const errorCodes = useHomeKeepDataStore((s) => s.errorCodes);
  const { run, errorMsg, isPending } = chrome.useServiceAction();
  const { FormError, PageHeader } = chrome;
  const [isRequested, setIsRequested] = useState(false);
  const sameBrand = errorCodes.filter((e) => isSameText(e.brand, brand));
  const brandName = sameBrand[0]?.brand ?? brand;
  const wanted = code ? `${brandName} ${code.toUpperCase()}` : brandName;

  const handleRequest = async () => {
    if (!code) return;
    const sent = await run(() =>
      chrome.services.decoder.requestCode({
        brand: brandName,
        code: code.toUpperCase(),
        category: query.get('category') ?? undefined,
        model: query.get('model') ?? undefined,
      }),
    );
    if (sent) setIsRequested(true);
  };

  return (
    <View style={layout.section}>
      <DecoderBreadcrumbs trail={[{ label: 'Error Decoder', to: '/decoder' }]} current={wanted} />
      <PageHeader title={`No published result for ${wanted}`} />
      <AppCard style={layout.formCard}>
        <AppText variant="body">
          HomeKeep does not guess. Check your manufacturer’s manual or contact a qualified
          technician. If you notice smoke, burning, gas or water near electrics, stop using the
          appliance now.
        </AppText>
        <FormError message={errorMsg} />
        {isRequested ? (
          <AppText variant="bodyStrong" tone="sage" role="status">
            Thank you. Editors can see that this code was requested.
          </AppText>
        ) : null}
        <View style={layout.linkRow}>
          {code && !isRequested ? (
            <AppButton label="Request This Code" loading={isPending} onPress={handleRequest} />
          ) : null}
          <AppButton
            label="Search Again"
            variant="secondary"
            onPress={() => navigate('/decoder')}
          />
        </View>
      </AppCard>
      {sameBrand.length ? (
        <View style={layout.card}>
          <AppText variant="titleMd" role="heading" aria-level={2}>
            Other {brandName} codes
          </AppText>
          <DecoderEntryLinks entries={sameBrand} />
        </View>
      ) : null}
    </View>
  );
}
