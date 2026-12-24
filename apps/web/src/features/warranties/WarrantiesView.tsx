import React from 'react';
import { View } from 'react-native';

import { AppText, usePalette } from '@homekeep/ui';

import { ChoicePills, PageHeader, StateMessage, WebLink } from '../../components';
import { useNavigation } from '../../core/navigation';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { DeadlineList } from '../deadlines';
import { type CoverageFilter, useWarrantiesView } from './useWarrantiesView';

const FILTERS: readonly { value: CoverageFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'warranty', label: 'Warranties' },
  { value: 'return_window', label: 'Return deadlines' },
];

export function WarrantiesView(): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { navigate } = useNavigation();
  const vm = useWarrantiesView();

  return (
    <View style={layout.section}>
      <PageHeader
        eyebrow="Coverage"
        title="Warranties & Returns"
        description="A seller’s return deadline and a warranty are separate, so each is listed on its own."
      />
      {vm.hasDeadlines ? (
        <>
          <ChoicePills
            label="Show"
            options={FILTERS}
            value={vm.filter}
            onChange={(filter) => vm.setFilter(filter as CoverageFilter)}
          />
          <AppText variant="titleMd" role="heading" aria-level={2}>
            Coming up
          </AppText>
          {vm.coming.length ? (
            <DeadlineList deadlines={vm.coming} />
          ) : (
            <AppText variant="body" tone="muted">
              Nothing is coming up.
            </AppText>
          )}
          {vm.ended.length ? (
            <>
              <AppText variant="titleMd" role="heading" aria-level={2}>
                Ended
              </AppText>
              <DeadlineList deadlines={vm.ended} />
            </>
          ) : null}
        </>
      ) : (
        <StateMessage
          title="No warranties or return deadlines yet"
          message="Add a return deadline to a purchase, or a warranty to an appliance."
          actionLabel="Add a Purchase"
          onAction={() => navigate('/purchases/new')}
        />
      )}
      {vm.withoutWarranty.length ? (
        <View style={layout.card}>
          <AppText variant="titleMd" role="heading" aria-level={2}>
            Appliances without a warranty record
          </AppText>
          {vm.withoutWarranty.map((appliance) => (
            <WebLink key={appliance.id} to={`/appliances/${appliance.id}`}>
              <AppText variant="bodyStrong" tone="copper">
                {appliance.name}
              </AppText>
            </WebLink>
          ))}
        </View>
      ) : null}
    </View>
  );
}
