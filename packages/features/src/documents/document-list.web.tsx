import React, { useState } from 'react';
import { View } from 'react-native';

import {
  type DocumentItem,
  formatFileSize,
  formatShortDate,
  getRepairTitle,
  useHomeKeepDataStore,
} from '@homekeep/shared';
import { AppButton, AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { DOCUMENT_TYPE_LABELS } from './document-options';
import { DocumentPreview } from './document-preview.web';
import { useDocumentsWebChrome } from './components/web-chrome';

export function DocumentList({
  documents,
  showLinks = false,
}: {
  documents: readonly DocumentItem[];
  /** Shows which appliance and purchase each document belongs to. */
  showLinks?: boolean;
}): React.JSX.Element {
  const {
    ConfirmDialog,
    FormError,
    SharingControls,
    WebLink,
    createLayoutStyles,
    downloadStoredFile,
    services,
    showToast,
    useHouseholdAccess,
    useServiceAction,
  } = useDocumentsWebChrome();
  const layout = createLayoutStyles(usePalette());
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const purchases = useHomeKeepDataStore((s) => s.purchases);
  const repairs = useHomeKeepDataStore((s) => s.repairs);
  const { run, errorMsg, isPending } = useServiceAction();
  const { canEdit } = useHouseholdAccess();
  const [previewing, setPreviewing] = useState<DocumentItem | null>(null);
  const [deleting, setDeleting] = useState<DocumentItem | null>(null);

  const handleDownload = (doc: DocumentItem) =>
    run(async () => {
      const file = await services.documents.open(doc.id);
      downloadStoredFile(doc.fileName ?? doc.title, file);
    });

  const handleDelete = async () => {
    if (!deleting) return;
    const deleted = await run(() => services.documents.remove(deleting.id));
    if (!deleted) return;
    setDeleting(null);
    showToast('Document deleted.');
  };

  const renderLinks = (doc: DocumentItem) => {
    const appliance = appliances.find((a) => a.id === doc.applianceId);
    const purchase = purchases.find((p) => p.id === doc.purchaseId);
    const repair = repairs.find((r) => r.id === doc.repairId);
    return (
      <>
        {appliance ? (
          <WebLink to={`/appliances/${appliance.id}`}>
            <AppText variant="caption" tone="copper">
              {appliance.name}
            </AppText>
          </WebLink>
        ) : null}
        {purchase ? (
          <WebLink to={`/purchases/${purchase.id}`}>
            <AppText variant="caption" tone="copper">
              Purchase: {purchase.productName}
            </AppText>
          </WebLink>
        ) : null}
        {repair ? (
          <WebLink to={`/repairs/${repair.id}`}>
            <AppText variant="caption" tone="copper">
              Repair: {getRepairTitle(repair)}
            </AppText>
          </WebLink>
        ) : null}
      </>
    );
  };

  return (
    <View style={layout.card}>
      {!deleting ? <FormError message={errorMsg} /> : null}
      <View style={layout.grid}>
        {documents.map((doc) => (
          <AppCard key={doc.id} style={layout.gridCard}>
            <View style={layout.linkRow}>
              <StatusPill label={DOCUMENT_TYPE_LABELS[doc.type]} tone="neutral" />
              <StatusPill
                label={doc.isPublicManualLink ? 'Public link' : 'Private file'}
                tone={doc.isPublicManualLink ? 'sage' : 'neutral'}
              />
            </View>
            <AppText variant="bodyStrong">{doc.title}</AppText>
            <AppText variant="caption" tone="muted">
              Added {formatShortDate(doc.uploadedAt)}
              {doc.sizeBytes ? ` • ${formatFileSize(doc.sizeBytes)}` : ''}
            </AppText>
            {!doc.isPublicManualLink && !doc.fileId ? (
              <AppText variant="caption" tone="muted">
                Sample record: no file is attached.
              </AppText>
            ) : null}
            {showLinks ? renderLinks(doc) : null}
            <SharingControls kind="documents" record={doc} name={doc.title} />
            <View style={layout.linkRow}>
              {doc.isPublicManualLink ? (
                <a
                  href={doc.url}
                  target="_blank"
                  rel="noreferrer"
                  style={{ textDecoration: 'none' }}
                >
                  <AppText variant="bodyStrong" tone="copper">
                    Open manual
                  </AppText>
                  <span className="hk-hidden"> {doc.title} in a new tab</span>
                </a>
              ) : null}
              {doc.fileId ? (
                <>
                  <AppButton
                    size="sm"
                    label="Preview"
                    accessibilityLabel={`Preview ${doc.title}`}
                    variant="secondary"
                    onPress={() => setPreviewing(doc)}
                  />
                  <AppButton
                    size="sm"
                    label="Download"
                    accessibilityLabel={`Download ${doc.title}`}
                    variant="secondary"
                    onPress={() => handleDownload(doc)}
                  />
                </>
              ) : null}
              {canEdit(doc) ? (
                <AppButton
                  size="sm"
                  label="Delete"
                  accessibilityLabel={`Delete ${doc.title}`}
                  variant="ghost"
                  onPress={() => setDeleting(doc)}
                />
              ) : null}
            </View>
          </AppCard>
        ))}
      </View>
      {previewing ? (
        <DocumentPreview document={previewing} onClose={() => setPreviewing(null)} />
      ) : null}
      {deleting ? (
        <ConfirmDialog
          title="Delete this document?"
          message={`“${deleting.title}” will be removed for good.`}
          confirmLabel="Delete Document"
          isPending={isPending}
          errorMsg={errorMsg}
          onConfirm={handleDelete}
          onClose={() => setDeleting(null)}
        />
      ) : null}
    </View>
  );
}
