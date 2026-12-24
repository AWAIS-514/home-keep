import React from 'react';
import { View } from 'react-native';

import { AppCard, AppText, usePalette } from '@homekeep/ui';

import { PageHeader, StateMessage, TextField, WebLink } from '../../components';
import { useNavigation } from '../../core/navigation';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { useSearchView } from './useSearchView';

export function SearchView(): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { query: params, navigate } = useNavigation();
  const query = params.get('q') ?? '';
  const groups = useSearchView(query);
  const count = groups.reduce((sum, group) => sum + group.hits.length, 0);

  const handleChange = (value: string) =>
    navigate(value ? `/search?q=${encodeURIComponent(value)}` : '/search', {
      replace: true,
      keepFocus: true,
    });

  return (
    <View style={layout.section}>
      <PageHeader eyebrow="All records" title="Search" />
      <TextField
        label="Search your household"
        type="search"
        hint="Appliances, purchases, documents, repairs, maintenance and error codes"
        value={query}
        onChange={handleChange}
      />
      {query.trim() ? (
        <span className="hk-hidden" role="status">
          {count} results
        </span>
      ) : null}
      {query.trim() && count === 0 ? (
        <StateMessage title="Nothing found" message="Check the spelling or try a shorter word." />
      ) : null}
      {groups.map((group) => (
        <View key={group.title} style={layout.card}>
          <AppText variant="titleMd" role="heading" aria-level={2}>
            {group.title}
          </AppText>
          {group.hits.map((hit) => (
            <WebLink key={hit.id} to={hit.path}>
              <AppCard style={layout.compactGap}>
                <AppText variant="bodyStrong">{hit.title}</AppText>
                <AppText variant="caption" tone="muted">
                  {hit.detail}
                </AppText>
              </AppCard>
            </WebLink>
          ))}
        </View>
      ))}
    </View>
  );
}
