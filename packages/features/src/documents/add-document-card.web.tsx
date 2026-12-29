import React from 'react';

import { type DocumentType, UPLOAD_ACCEPT } from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { DOCUMENT_TYPE_OPTIONS } from './document-options';
import { useDocumentsWebChrome } from './components/web-chrome';
import { useAddDocument } from './hooks/use-add-document';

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
  const { ChoicePills, FileField, FormError, PrivateField, SelectField, TextField, createLayoutStyles } =
    useDocumentsWebChrome();
  const layout = createLayoutStyles(usePalette());
  const form = useAddDocument({
    applianceId: fixedApplianceId,
    purchaseId,
    repairId,
    onSaved,
  });

  return (
    <AppCard style={layout.formCard}>
      {!hideTitle ? <AppText variant="titleSm">Add a document</AppText> : null}
      {!form.belongsToRecord ? (
        <ChoicePills
          label="Document source"
          options={[
            { value: 'file', label: 'Upload a private file' },
            { value: 'link', label: 'Link a public manual' },
          ]}
          value={form.source}
          onChange={(value: string) => form.setSource(value as 'file' | 'link')}
        />
      ) : null}
      <div className="hk-form">
        {form.source === 'file' ? (
          <>
            <FileField
              label="File"
              required
              accept={UPLOAD_ACCEPT}
              hint={form.file ? `Chosen: ${form.file.name}` : 'PDF, JPG or PNG, up to 10 MB'}
              onSelect={(files: File[]) => form.setFile(files[0] ?? null)}
            />
            <SelectField
              label="Type"
              options={DOCUMENT_TYPE_OPTIONS}
              value={form.type}
              onChange={(value: string) => form.setType(value as DocumentType)}
            />
          </>
        ) : (
          <TextField
            label="Web address"
            type="url"
            required
            placeholder="https://"
            hint="Use the manufacturer’s own page"
            value={form.url}
            onChange={form.setUrl}
          />
        )}
        <TextField
          label="Title"
          required={form.source === 'link'}
          hint={form.source === 'file' ? 'Leave empty to use the file name' : undefined}
          value={form.title}
          onChange={form.setTitle}
        />
        {!fixedApplianceId && !form.belongsToRecord ? (
          <SelectField
            label="Appliance"
            placeholder="Not linked"
            options={form.appliances.map((a) => ({ value: a.id, label: a.name }))}
            value={form.chosenApplianceId}
            onChange={form.setChosenApplianceId}
          />
        ) : null}
      </div>
      <PrivateField checked={form.isPrivate} onChange={form.setIsPrivate} />
      <FormError message={form.errorMsg} />
      <AppButton
        label={form.source === 'link' ? 'Add Link' : 'Upload Document'}
        loading={form.isPending}
        style={layout.startBtn}
        onPress={form.handleSave}
      />
    </AppCard>
  );
}
