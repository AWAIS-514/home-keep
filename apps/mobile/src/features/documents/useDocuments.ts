import { useRef, useState } from 'react';
import { Alert, Linking } from 'react-native';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';

import { type DocumentType, useHomeKeepDataStore } from '@homekeep/shared';

export type DocScope = 'private' | 'public';

export function useDocuments() {
  const { documents = [], appliances = [], addDocument, deleteDocument } = useHomeKeepDataStore();

  const addSheetRef = useRef<BottomSheetModal | null>(null);
  const [scope, setScope] = useState<DocScope>('private');
  const [query, setQuery] = useState('');

  const [title, setTitle] = useState('');
  const [docType, setDocType] = useState<DocumentType>('manual');
  const [urlOrFile, setUrlOrFile] = useState('');
  const [applianceId, setApplianceId] = useState(appliances[0]?.id ?? '');

  const openAddSheet = () => {
    addSheetRef.current?.present();
  };

  const closeAddSheet = () => {
    addSheetRef.current?.dismiss();
  };

  const handleAdd = () => {
    if (!title.trim() || !urlOrFile.trim()) return;
    addDocument({
      title: title.trim(),
      type: docType,
      isPublicManualLink: scope === 'public',
      url: urlOrFile.trim(),
      applianceId: applianceId || undefined,
      uploadedAt: new Date().toISOString().slice(0, 10),
    });
    setTitle('');
    setUrlOrFile('');
    addSheetRef.current?.dismiss();
  };

  const handleOpen = async (url: string, docTitle: string) => {
    if (url.startsWith('http')) {
      const ok = await Linking.canOpenURL(url).catch(() => false);
      if (ok) {
        await Linking.openURL(url);
        return;
      }
    }
    Alert.alert(docTitle, `Stored reference: ${url}`);
  };

  const filtered = documents
    .filter((d) => (scope === 'public' ? d.isPublicManualLink : !d.isPublicManualLink))
    .filter((d) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      const app = appliances.find((a) => a.id === d.applianceId);
      return (
        d.title.toLowerCase().includes(q) ||
        d.type.toLowerCase().includes(q) ||
        (app?.name.toLowerCase().includes(q) ?? false) ||
        (app?.brand.toLowerCase().includes(q) ?? false) ||
        (app?.model.toLowerCase().includes(q) ?? false)
      );
    });

  return {
    scope,
    setScope,
    query,
    setQuery,
    addSheetRef,
    openAddSheet,
    closeAddSheet,
    title,
    setTitle,
    docType,
    setDocType,
    urlOrFile,
    setUrlOrFile,
    applianceId,
    setApplianceId,
    appliances,
    filtered,
    handleAdd,
    handleOpen,
    deleteDocument,
  };
}
