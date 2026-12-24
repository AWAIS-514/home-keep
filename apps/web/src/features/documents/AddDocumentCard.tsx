import React, { useState } from 'react';

import { type DocumentType, UPLOAD_ACCEPT, useHomeKeepDataStore } from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { ChoicePills, FileField, FormError, SelectField, TextField } from '../../components';
import { showToast } from '../../core/feedback';
import { toFileUpload } from '../../core/files';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { PrivateField } from '../sharing';
import { DOCUMENT_TYPE_OPTIONS } from './documentOptions';

type Source = 'file' | 'link';

export function AddDocumentCard({
  applianceId: fixedApplianceId,
  purchaseId,
  repairId,
  hideTitle,
  onSaved,
}: {
  /** When set, new documents belong to this record and no choice is shown. */
  applianceId?: string;
  purchaseId?: string;
  repairId?: string;
  hideTitle?: boolean;
  onSaved?: () => void;
}): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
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
  // Files of a purchase or repair are private, so a public link is not offered there.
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

  return (
    <AppCard style={layout.formCard}>
      {!hideTitle ? <AppText variant="titleSm">Add a document</AppText> : null}
      {!belongsToRecord ? (
        <ChoicePills
          label="Document source"
          options={[
            { value: 'file', label: 'Upload a private file' },
            { value: 'link', label: 'Link a public manual' },
          ]}
          value={source}
          onChange={(value) => setSource(value as Source)}
        />
      ) : null}
      <div className="hk-form">
        {source === 'file' ? (
          <>
            <FileField
              label="File"
              required
              accept={UPLOAD_ACCEPT}
              hint={file ? `Chosen: ${file.name}` : 'PDF, JPG or PNG, up to 10 MB'}
              onSelect={(files) => setFile(files[0] ?? null)}
            />
            <SelectField
              label="Type"
              options={DOCUMENT_TYPE_OPTIONS}
              value={type}
              onChange={(value) => setType(value as DocumentType)}
            />
          </>
        ) : (
          <TextField
            label="Web address"
            type="url"
            required
            placeholder="https://"
            hint="Use the manufacturer’s own page"
            value={url}
            onChange={setUrl}
          />
        )}
        <TextField
          label="Title"
          required={source === 'link'}
          hint={source === 'file' ? 'Leave empty to use the file name' : undefined}
          value={title}
          onChange={setTitle}
        />
        {!fixedApplianceId && !belongsToRecord ? (
          <SelectField
            label="Appliance"
            placeholder="Not linked"
            options={appliances.map((a) => ({ value: a.id, label: a.name }))}
            value={chosenApplianceId}
            onChange={setChosenApplianceId}
          />
        ) : null}
      </div>
      <PrivateField checked={isPrivate} onChange={setIsPrivate} />
      <FormError message={errorMsg} />
      <AppButton
        label={source === 'link' ? 'Add Link' : 'Upload Document'}
        loading={isPending}
        style={layout.startBtn}
        onPress={handleSave}
      />
    </AppCard>
  );
}
