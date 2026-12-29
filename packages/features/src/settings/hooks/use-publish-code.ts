import { useState } from 'react';

import {
  type ApplicabilityLevel,
  type PublishErrorCodeInput,
  useHomeKeepDataStore,
} from '@homekeep/shared';

import type { PublishCodeForm } from '../types/publish-code.types';
import { useSettingsWebChrome } from '../components/web-chrome';
import { toPublishInput } from '../helpers/to-publish-input.helper';

const EMPTY_FORM: PublishCodeForm = {
  category: '',
  brand: '',
  model: '',
  code: '',
  title: '',
  explanation: '',
  possibleCauses: '',
  safeChecks: '',
  escalationGuidance: '',
  sourceReference: '',
  manualUrl: '',
  lastReviewedDate: '',
};

export function usePublishCode() {
  const { services, showToast, useServiceAction } = useSettingsWebChrome();
  const errorCodes = useHomeKeepDataStore((s) => s.errorCodes);
  const auditLogs = useHomeKeepDataStore((s) => s.auditLogs);
  const feedback = useHomeKeepDataStore((s) => s.feedback);
  const codeRequests = useHomeKeepDataStore((s) => s.codeRequests);
  const { run, errorMsg, isPending } = useServiceAction();
  const [form, setForm] = useState<PublishCodeForm>(EMPTY_FORM);
  const [severity, setSeverity] = useState<PublishErrorCodeInput['severity']>('medium');
  const [modelMatch, setModelMatch] = useState<ApplicabilityLevel>('exact_model');

  const setField = (field: keyof PublishCodeForm, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  const handlePublishCode = async () => {
    const published = await run(() =>
      services.decoder.publish(toPublishInput(form, severity, modelMatch)),
    );
    if (!published) return;
    setForm(EMPTY_FORM);
    showToast('Error code published and added to the audit log.');
  };

  return {
    errorCodesCount: errorCodes.length,
    problemReports: feedback
      .filter((item) => !item.helpful)
      .map((item) => {
        const entry = errorCodes.find((e) => e.id === item.errorCodeId);
        return { ...item, target: entry ? `${entry.brand} ${entry.code}` : 'Removed code' };
      }),
    helpfulCount: feedback.filter((item) => item.helpful).length,
    codeRequests,
    auditLogs,
    form,
    setField,
    severity,
    setSeverity,
    modelMatch,
    setModelMatch,
    errorMsg,
    isPending,
    handlePublishCode,
  };
}
