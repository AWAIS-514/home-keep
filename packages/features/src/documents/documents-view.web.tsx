import React from 'react';
import { View } from 'react-native';

import { AppButton, usePalette } from '@homekeep/ui';

import { AddDocumentCard } from './add-document-card.web';
import type { DocumentScope } from './types/document-scope.types';
import { DocumentList } from './document-list.web';
import { useDocumentsWebChrome } from './components/web-chrome';
import { useDocumentsView } from './use-documents-view';

export function DocumentsView(): React.JSX.Element {
  const { ChoicePills, Dialog, PageHeader, StateMessage, TextField, createLayoutStyles } =
    useDocumentsWebChrome();
  const layout = createLayoutStyles(usePalette());
  const vm = useDocumentsView();

  return (
    <View style={layout.section}>
      <PageHeader
        eyebrow="Archive & manuals"
        title="Documents & Manuals"
        description="Files stay in this browser for now. Only people in your household can open them, and only you if you mark one as private."
      >
        <AppButton label="+ Add Document" onPress={() => vm.setShowAddModal(true)} />
      </PageHeader>
      {vm.hasDocuments ? (
        <div className="hk-toolbar">
          <ChoicePills
            label="Show documents"
            options={[
              { value: 'all', label: 'All' },
              { value: 'private', label: 'Private files' },
              { value: 'public', label: 'Public manuals' },
            ]}
            value={vm.scope}
            onChange={(scope: string) => vm.setScope(scope as DocumentScope)}
          />
          <div className="hk-field-narrow">
            <TextField
              label="Search documents"
              type="search"
              value={vm.query}
              onChange={vm.setQuery}
            />
          </div>
        </div>
      ) : null}
      {vm.filtered.length ? (
        <DocumentList documents={vm.filtered} showLinks />
      ) : (
        <StateMessage
          title={vm.hasDocuments ? 'No matching documents' : 'No documents yet'}
          message={
            vm.hasDocuments
              ? 'Try another word or show all documents.'
              : 'Upload a receipt, warranty certificate or manual to start.'
          }
        />
      )}
      {vm.showAddModal ? (
        <Dialog title="Add Document or Manual" onClose={() => vm.setShowAddModal(false)}>
          <AddDocumentCard hideTitle onSaved={() => vm.setShowAddModal(false)} />
        </Dialog>
      ) : null}
    </View>
  );
}
