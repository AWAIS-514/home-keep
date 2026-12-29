import React from 'react';
import { View } from 'react-native';

import { useAuthStore } from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { buildDecoderBrandPath } from '@homekeep/navigation';

import { useDecoderWebChrome } from './components/web-chrome';
import { DecoderEntryLinks } from './decoder-parts.web';
import { SavedIssues } from './saved-issues.web';
import { useGuidedSearch } from './hooks/use-guided-search';

const toOptions = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

export function DecoderHomePage(): React.JSX.Element {
  const chrome = useDecoderWebChrome();
  const layout = chrome.createLayoutStyles(usePalette());
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const navigation = chrome.useNavigation();
  const vm = useGuidedSearch(navigation);
  const { FormError, Icon, PageHeader, SectionCard, SelectField, TextField, WebLink } = chrome;

  return (
    <View style={layout.section}>
      <PageHeader
        eyebrow="Diagnostic knowledge base"
        title="Appliance Error Code Decoder"
        description="Find what a code means, what is safe to check yourself and when to call a technician. No account needed."
      />
      <div className="hk-split">
        <div>
          <AppCard style={layout.formCard}>
            <AppText variant="titleSm" role="heading" aria-level={2}>
              Find your code
            </AppText>
            <form
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                vm.handleSubmit();
              }}
            >
              <div className="hk-form">
                {vm.appliances.length ? (
                  <SelectField
                    label="Use one of my appliances"
                    wide
                    placeholder="Choose, or fill in below"
                    options={vm.appliances.map((a) => ({ value: a.id, label: a.name }))}
                    value=""
                    onChange={vm.chooseAppliance}
                  />
                ) : null}
                <SelectField
                  label="1. Appliance type"
                  placeholder="Any type"
                  options={toOptions(vm.choices.categories)}
                  value={vm.category}
                  onChange={vm.chooseCategory}
                />
                <SelectField
                  label="2. Brand"
                  required
                  placeholder="Choose a brand"
                  options={toOptions(vm.choices.brands)}
                  value={vm.brand}
                  onChange={vm.chooseBrand}
                />
                <TextField
                  label="3. Model number"
                  hint="On the rating plate. Type it even if it is not suggested."
                  suggestions={vm.choices.models}
                  value={vm.model}
                  onChange={vm.setModel}
                />
                <TextField
                  label="4. Error code"
                  required
                  placeholder="E24"
                  value={vm.code}
                  onChange={vm.setCode}
                />
              </div>
              <button type="submit" hidden />
            </form>
            <FormError message={vm.errorMsg} />
            <AppButton label="Find Code" style={layout.startBtn} onPress={vm.handleSubmit} />
          </AppCard>

          {isAuthenticated ? <SavedIssues /> : null}
        </div>
        <div>
          <AppCard style={layout.formCard}>
            <TextField
              label="Or search everything"
              type="search"
              hint="For example: Samsung 4C"
              value={vm.quickSearch}
              onChange={vm.setQuickSearch}
            />
            {vm.quickSearch.trim() ? (
              <View style={layout.card} role="status">
                {vm.quickResults.length ? (
                  <DecoderEntryLinks entries={vm.quickResults} />
                ) : (
                  <AppText variant="body" tone="muted">
                    No published code matches. Use the steps above to request it.
                  </AppText>
                )}
              </View>
            ) : null}
          </AppCard>

          <SectionCard title="Browse by brand">
            {vm.choices.brands.map((brand, index) => (
              <WebLink
                key={brand}
                to={buildDecoderBrandPath(brand)}
                className="hk-row"
                style={{ borderRadius: 0 }}
              >
                <View
                  style={[layout.rowBetween, layout.listRow, index > 0 ? layout.listDivider : null]}
                >
                  <AppText variant="bodyStrong">{brand} codes</AppText>
                  <Icon name="chevron-right" size={16} />
                </View>
              </WebLink>
            ))}
          </SectionCard>
        </div>
      </div>
    </View>
  );
}
