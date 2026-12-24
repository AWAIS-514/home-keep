import React, { useState } from 'react';
import { View } from 'react-native';

import { AppButton, usePalette } from '@homekeep/ui';

import { ChoicePills, Dialog, PageHeader, StateMessage, TextField } from '../../components';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { AddDocumentCard } from './AddDocumentCard';
import { DocumentList } from './DocumentList';
import { type DocumentScope, useDocumentsView } from './useDocumentsView';

export function DocumentsView(): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const vm = useDocumentsView();
  const [showAddModal, setShowAddModal] = useState(false);

  return (
    <View style={layout.section}>
      <PageHeader
        eyebrow="Archive & manuals"
        title="Documents & Manuals"
        description="Files stay in this browser for now. Only people in your household can open them, and only you if you mark one as private."
      >
        <AppButton label="+ Add Document" onPress={() => setShowAddModal(true)} />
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
            onChange={(scope) => vm.setScope(scope as DocumentScope)}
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
      {showAddModal ? (
        <Dialog title="Add Document or Manual" onClose={() => setShowAddModal(false)}>
          <AddDocumentCard hideTitle onSaved={() => setShowAddModal(false)} />
        </Dialog>
      ) : null}
    </View>
  );
}
