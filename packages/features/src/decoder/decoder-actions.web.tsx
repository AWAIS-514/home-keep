import React, { useState } from 'react';
import { View } from 'react-native';

import {
  type ErrorCodeResult,
  type FeedbackReason,
  isSameText,
  useAuthStore,
  useHomeKeepDataStore,
  getTodayIso,
} from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { useDecoderWebChrome } from './components/web-chrome';

const REASONS: readonly { value: FeedbackReason; label: string }[] = [
  { value: 'incorrect', label: 'Something is incorrect' },
  { value: 'outdated', label: 'It is outdated' },
  { value: 'unhelpful', label: 'It did not help' },
];

type OpenDialog = 'none' | 'save' | 'report';

export function DecoderActions({ entry }: { entry: ErrorCodeResult }): React.JSX.Element {
  const chrome = useDecoderWebChrome();
  const layout = chrome.createLayoutStyles(usePalette());
  const { path, query, navigate } = chrome.useNavigation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { run, errorMsg, isPending } = chrome.useServiceAction();
  const { FormError } = chrome;
  const [dialog, setDialog] = useState<OpenDialog>('none');
  const [hasAnswered, setHasAnswered] = useState(false);

  const handleSave = () => {
    if (isAuthenticated) return setDialog('save');
    const search = query.toString();
    navigate(`/auth?next=${encodeURIComponent(search ? `${path}?${search}` : path)}`);
  };

  const handleHelpful = async () => {
    const sent = await run(() =>
      chrome.services.decoder.submitFeedback({ errorCodeId: entry.id, helpful: true }),
    );
    if (sent) setHasAnswered(true);
  };

  return (
    <AppCard style={layout.formCard}>
      <View style={layout.linkRow}>
        <AppButton
          label={isAuthenticated ? 'Save This Issue' : 'Sign In to Save This Issue'}
          onPress={handleSave}
        />
      </View>
      {hasAnswered ? (
        <AppText variant="body" role="status">
          Thank you. An editor will see your feedback.
        </AppText>
      ) : (
        <View style={layout.linkRow}>
          <AppText variant="body">Was this helpful?</AppText>
          <AppButton label="Yes" variant="secondary" loading={isPending} onPress={handleHelpful} />
          <AppButton
            label="Report a Problem"
            variant="secondary"
            onPress={() => setDialog('report')}
          />
        </View>
      )}
      <FormError message={errorMsg} />
      {dialog === 'save' ? (
        <SaveIssueDialog entry={entry} onClose={() => setDialog('none')} />
      ) : null}
      {dialog === 'report' ? (
        <ReportDialog
          entry={entry}
          onClose={() => setDialog('none')}
          onSent={() => {
            setDialog('none');
            setHasAnswered(true);
          }}
        />
      ) : null}
    </AppCard>
  );
}

function SaveIssueDialog({
  entry,
  onClose,
}: {
  entry: ErrorCodeResult;
  onClose: () => void;
}): React.JSX.Element {
  const chrome = useDecoderWebChrome();
  const layout = chrome.createLayoutStyles(usePalette());
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const { run, errorMsg, isPending } = chrome.useServiceAction();
  const { ChoicePills, Dialog, FormError, SelectField, TextAreaField } = chrome;
  // Suggested only on an exact model match; the person can choose any other.
  const [applianceId, setApplianceId] = useState(
    () =>
      appliances.find(
        (a) => isSameText(a.brand, entry.brand) && isSameText(a.model, entry.model ?? ''),
      )?.id ?? '',
  );
  const [status, setStatus] = useState<'open' | 'resolved'>('open');
  const [tried, setTried] = useState('');

  const handleSave = async () => {
    const saved = await run(() =>
      chrome.services.issues.create({
        applianceId: applianceId || undefined,
        errorCode: entry.code,
        symptoms: `${entry.brand} ${entry.code}: ${entry.title}`,
        reportedDate: getTodayIso(),
        status,
        troubleshootingAttempted: tried.trim() || undefined,
      }),
    );
    if (!saved) return;
    chrome.showToast('Issue saved.');
    onClose();
  };

  return (
    <Dialog title={`Save ${entry.brand} ${entry.code}`} onClose={onClose}>
      <SelectField
        label="Appliance"
        placeholder="Not linked, keep as a temporary record"
        options={appliances.map((a) => ({ value: a.id, label: `${a.name} (${a.model})` }))}
        value={applianceId}
        onChange={setApplianceId}
      />
      <ChoicePills
        label="Is it solved?"
        options={[
          { value: 'open', label: 'Still a problem' },
          { value: 'resolved', label: 'Solved' },
        ]}
        value={status}
        onChange={(value: string) => setStatus(value as 'open' | 'resolved')}
      />
      <TextAreaField label="What have you tried?" value={tried} onChange={setTried} />
      <FormError message={errorMsg} />
      <View style={layout.linkRow}>
        <AppButton label="Save Issue" loading={isPending} onPress={handleSave} />
        <AppButton label="Cancel" variant="secondary" onPress={onClose} />
      </View>
    </Dialog>
  );
}

function ReportDialog({
  entry,
  onClose,
  onSent,
}: {
  entry: ErrorCodeResult;
  onClose: () => void;
  onSent: () => void;
}): React.JSX.Element {
  const chrome = useDecoderWebChrome();
  const layout = chrome.createLayoutStyles(usePalette());
  const { run, errorMsg, isPending } = chrome.useServiceAction();
  const { Dialog, FormError, SelectField, TextAreaField } = chrome;
  const [reason, setReason] = useState<FeedbackReason>('incorrect');
  const [note, setNote] = useState('');

  const handleSend = async () => {
    const sent = await run(() =>
      chrome.services.decoder.submitFeedback({
        errorCodeId: entry.id,
        helpful: false,
        reason,
        note: note.trim() || undefined,
      }),
    );
    if (sent) onSent();
  };

  return (
    <Dialog title="Report a problem" onClose={onClose}>
      <SelectField
        label="What is wrong?"
        options={REASONS}
        value={reason}
        onChange={(value: string) => setReason(value as FeedbackReason)}
      />
      <TextAreaField
        label="Details"
        hint="Please leave out names, addresses and serial numbers"
        value={note}
        onChange={setNote}
      />
      <FormError message={errorMsg} />
      <View style={layout.linkRow}>
        <AppButton label="Send Report" loading={isPending} onPress={handleSend} />
        <AppButton label="Cancel" variant="secondary" onPress={onClose} />
      </View>
    </Dialog>
  );
}
