import { useEffect, useState } from 'react';

import {
  type DocumentType,
  type FileUpload,
  type HomeKeepServices,
  type StoredFile,
  useHomeKeepDataStore,
} from '@homekeep/shared';

import type { ServiceRun } from '../../service-run.types';
import type { MobileDocumentScope } from '../types/document-scope.types';

export function useDocuments(services: HomeKeepServices, run: ServiceRun) {
  const documents = useHomeKeepDataStore((s) => s.documents);
  const appliances = useHomeKeepDataStore((s) => s.appliances);

  const [scope, setScope] = useState<MobileDocumentScope>('private');
  const [query, setQuery] = useState('');
  const [title, setTitle] = useState('');
  const [docType, setDocType] = useState<DocumentType>('manual');
  const [urlOrFile, setUrlOrFile] = useState('');
  const [applianceId, setApplianceId] = useState(appliances[0]?.id ?? '');
  const [file, setFile] = useState<FileUpload | null>(null);

  useEffect(() => {
    if (applianceId && appliances.some((a) => a.id === applianceId)) return;
    setApplianceId(appliances[0]?.id ?? '');
  }, [appliances, applianceId]);

  const attachFile = (upload: FileUpload) => {
    setFile(upload);
    setUrlOrFile(upload.name);
    if (!title.trim()) setTitle(upload.name);
  };

  const handleAdd = (): boolean => {
    if (!title.trim()) return false;
    if (scope === 'public') {
      if (!urlOrFile.trim()) return false;
      void run(async () => {
        await services.documents.addManualLink({
          title: title.trim(),
          url: urlOrFile.trim(),
          applianceId: applianceId || undefined,
        });
        setTitle('');
        setUrlOrFile('');
        setFile(null);
      });
      return true;
    }
    if (!file) return false;
    void run(async () => {
      await services.documents.upload(
        {
          title: title.trim(),
          type: docType,
          applianceId: applianceId || undefined,
        },
        file,
      );
      setTitle('');
      setUrlOrFile('');
      setFile(null);
    });
    return true;
  };

  const removeDocument = (id: string) => {
    void run(async () => {
      await services.documents.remove(id);
    });
  };

  const openDocument = async (id: string): Promise<StoredFile | undefined> => {
    let opened: StoredFile | undefined;
    const ok = await run(async () => {
      opened = await services.documents.open(id);
    });
    return ok ? opened : undefined;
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
    title,
    setTitle,
    docType,
    setDocType,
    urlOrFile,
    setUrlOrFile,
    applianceId,
    setApplianceId,
    file,
    attachFile,
    appliances,
    filtered,
    handleAdd,
    removeDocument,
    openDocument,
  };
}
