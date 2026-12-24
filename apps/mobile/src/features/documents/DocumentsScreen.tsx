import React from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatShortDate } from '@homekeep/shared';
import {
  AppButton,
  AppCard,
  AppText,
  SearchBar,
  SegmentedToggle,
  StatusPill,
  usePalette,
} from '@homekeep/ui';

import { createScreenStyles } from '../../styles/screen.styles';
import { AddDocumentSheet } from './AddDocumentSheet';
import { type DocScope, useDocuments } from './useDocuments';

export function DocumentsScreen(): React.JSX.Element {
  const palette = usePalette();
  const styles = createScreenStyles(palette);
  const vm = useDocuments();

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.rowBetween}>
          <View style={styles.info}>
            <AppText variant="caption" tone="muted">
              Public manuals are stored separately from private files.
            </AppText>
          </View>
          <AppButton label="+ Add Doc" variant="primary" onPress={vm.openAddSheet} />
        </View>

        <SegmentedToggle<DocScope>
          value={vm.scope}
          onChange={vm.setScope}
          options={[
            { value: 'private', label: 'Private Files' },
            { value: 'public', label: 'Public Manuals' },
          ]}
        />

        <SearchBar
          value={vm.query}
          onChangeText={vm.setQuery}
          placeholder="Search title, type, brand, or model"
        />

        {vm.filtered.length === 0 ? (
          <AppCard>
            <AppText variant="caption" tone="muted">
              No {vm.scope === 'public' ? 'public manuals' : 'private files'} match your filter.
            </AppText>
          </AppCard>
        ) : (
          vm.filtered.map((doc) => (
            <AppCard key={doc.id} style={styles.card}>
              <View style={styles.rowBetween}>
                <StatusPill
                  label={doc.isPublicManualLink ? 'Public Link' : 'Private Upload'}
                  tone={doc.isPublicManualLink ? 'sage' : 'neutral'}
                />
                <AppText variant="caption" tone="muted">
                  {doc.type}
                </AppText>
              </View>
              <AppText variant="bodyStrong">{doc.title}</AppText>
              <AppText variant="caption" tone="muted">
                Added {formatShortDate(doc.uploadedAt)} • {doc.url}
              </AppText>
              <View style={styles.wrapRow}>
                <AppButton
                  label="Open / Download"
                  variant="secondary"
                  onPress={() => vm.handleOpen(doc.url, doc.title)}
                />
                <AppButton
                  label="Delete"
                  variant="ghost"
                  onPress={() => vm.deleteDocument(doc.id)}
                />
              </View>
            </AppCard>
          ))
        )}
      </ScrollView>

      <AddDocumentSheet vm={vm} />
    </SafeAreaView>
  );
}
