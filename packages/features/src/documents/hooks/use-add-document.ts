import { useState } from 'react';

import { type DocumentType, useHomeKeepDataStore } from '@homekeep/shared';

import { useDocumentsWebChrome } from '../components/web-chrome';

type Source = 'file' | 'link';

export function useAddDocument({
  applianceId: fixedApplianceId,
  purchaseId,
  repairId,
  onSaved,
}: {
  applianceId?: string;
  purchaseId?: string;
  repairId?: string;
  onSaved?: () => void;
}) {
  const { services, showToast, toFileUpload, useServiceAction } = useDocumentsWebChrome();
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const { run, errorMsg, setErrorMsg, isPending } = useServiceAction();
  const [source, setSource] = useState<Source>('file');
  const [title, setTitle] = useState('');
  const [type, setType] = useState<DocumentType>(() => {
    if (purchaseId) return 'receipt';
    return repairId ? 'invoice' : 'warranty_certificate';
  });
  const [isPrivate, setIsPrivate] = useState(false);
  const [url, setUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [chosenApplianceId, setChosenApplianceId] = useState('');
  const belongsToRecord = Boolean(purchaseId || repairId);
  const applianceId = (fixedApplianceId ?? chosenApplianceId) || undefined;

  const handleSave = async () => {
    if (source === 'file' && !file) return setErrorMsg('Choose a file first.');
    const saved = await run(async () => {
      if (source === 'link') {
        await services.documents.addManualLink({
          title,
          url,
          applianceId,
          isPrivate: isPrivate || undefined,
        });
      } else if (file) {
        await services.documents.upload(
          {
            title: title.trim() || file.name,
            type,
            applianceId,
            purchaseId,
            repairId,
            isPrivate: isPrivate || undefined,
          },
          await toFileUpload(file),
        );
      }
    });
    if (!saved) return;
    setTitle('');
    setUrl('');
    setFile(null);
    setIsPrivate(false);
    showToast(source === 'link' ? 'Manual link added.' : 'Document uploaded.');
    onSaved?.();
  };

  return {
    appliances,
    source,
    setSource,
    title,
    setTitle,
    type,
    setType,
    isPrivate,
    setIsPrivate,
    url,
    setUrl,
    file,
    setFile,
    chosenApplianceId,
    setChosenApplianceId,
    belongsToRecord,
    handleSave,
    errorMsg,
    isPending,
  };
}
