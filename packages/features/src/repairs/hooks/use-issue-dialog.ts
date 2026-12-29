import { useState } from 'react';

import { getTodayIso, type Issue, useHomeKeepDataStore } from '@homekeep/shared';

import { useRepairsWebChrome } from '../components/web-chrome';

export function useIssueDialog(issue: Issue | undefined, applianceId: string, onClose: () => void) {
  const { services, showToast, useServiceAction } = useRepairsWebChrome();
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const { run, errorMsg, isPending } = useServiceAction();
  const [draft, setDraft] = useState(() => ({
    applianceId: issue ? (issue.applianceId ?? '') : applianceId,
    symptoms: issue?.symptoms ?? '',
    errorCode: issue?.errorCode ?? '',
    reportedDate: issue?.reportedDate ?? getTodayIso(),
    troubleshootingAttempted: issue?.troubleshootingAttempted ?? '',
    status: issue?.status ?? ('open' as Issue['status']),
    outcome: issue?.outcome ?? '',
  }));
  const setField = (patch: Partial<typeof draft>) =>
    setDraft((current) => ({ ...current, ...patch }));

  const handleSave = async () => {
    const input = { ...draft, applianceId: draft.applianceId || undefined };
    const saved = await run(() =>
      issue ? services.issues.update(issue.id, input) : services.issues.create(input),
    );
    if (!saved) return;
    showToast('Issue saved.');
    onClose();
  };

  return { appliances, draft, setField, handleSave, errorMsg, isPending };
}
