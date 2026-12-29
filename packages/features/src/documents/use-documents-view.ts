import { useState } from 'react';

import { useHomeKeepDataStore } from '@homekeep/shared';

import { DOCUMENT_TYPE_LABELS } from './document-options';
import type { DocumentScope } from './types/document-scope.types';

export function useDocumentsView() {
  const documents = useHomeKeepDataStore((s) => s.documents);
  const [scope, setScope] = useState<DocumentScope>('all');
  const [query, setQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const needle = query.trim().toLowerCase();
  const filtered = documents.filter(
    (d) =>
      (scope === 'all' || d.isPublicManualLink === (scope === 'public')) &&
      `${d.title} ${DOCUMENT_TYPE_LABELS[d.type]}`.toLowerCase().includes(needle),
  );

  return {
    hasDocuments: documents.length > 0,
    scope,
    setScope,
    query,
    setQuery,
    filtered,
    showAddModal,
    setShowAddModal,
  };
}
