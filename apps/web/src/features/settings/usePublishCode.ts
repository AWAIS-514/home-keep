import { useState } from 'react';

import {
  type ApplicabilityLevel,
  type PublishErrorCodeInput,
  useHomeKeepDataStore,
} from '@homekeep/shared';

import { showToast } from '../../core/feedback';
import { services, useServiceAction } from '../../core/services';

export interface PublishCodeForm {
  category: string;
  brand: string;
  model: string;
  code: string;
  title: string;
  explanation: string;
  possibleCauses: string;
  safeChecks: string;
  escalationGuidance: string;
  sourceReference: string;
  manualUrl: string;
  lastReviewedDate: string;
}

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

const toLines = (text: string): string[] =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

function toPublishInput(
  form: PublishCodeForm,
  severity: PublishErrorCodeInput['severity'],
  modelMatch: ApplicabilityLevel,
): PublishErrorCodeInput {
  const model = form.model.trim();
  return {
    ...form,
    model: model || undefined,
    manualUrl: form.manualUrl.trim() || undefined,
    severity,
    // Without a model, a result must not claim to match one (FR-013).
    applicability: model ? modelMatch : 'brand_agnostic',
    possibleCauses: toLines(form.possibleCauses),
    safeChecks: toLines(form.safeChecks).map((instruction, index) => ({
      id: `step-${index + 1}`,
      sequence: index + 1,
      instruction,
      requiresQualifiedTechnician: false,
    })),
  };
}

export function usePublishCode() {
  const { errorCodes, auditLogs, feedback, codeRequests } = useHomeKeepDataStore();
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
