import React from 'react';
import { View } from 'react-native';

import {
  type ApplicabilityLevel,
  type AuditLogEntry,
  type CodeRequest,
  type DecoderFeedback,
  formatShortDate,
  getApplicabilityLabel,
  type PublishErrorCodeInput,
} from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { useSettingsWebChrome } from './components/web-chrome';
import { usePublishCode } from './hooks/use-publish-code';

const SEVERITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
] as const;

const MATCH_OPTIONS = (['exact_model', 'model_family'] as const).map((value) => ({
  value,
  label: getApplicabilityLabel(value),
}));

const AUDIT_COLUMNS = [
  { key: 'date', header: 'Date', render: (log: AuditLogEntry) => formatShortDate(log.timestamp) },
  { key: 'actor', header: 'Who', render: (log: AuditLogEntry) => log.actor },
  { key: 'action', header: 'Action', render: (log: AuditLogEntry) => log.action },
  { key: 'target', header: 'Record', render: (log: AuditLogEntry) => log.target },
];

const REPORT_COLUMNS = [
  {
    key: 'date',
    header: 'Date',
    render: (report: DecoderFeedback & { target: string }) => formatShortDate(report.createdAt),
  },
  {
    key: 'code',
    header: 'Code',
    render: (report: DecoderFeedback & { target: string }) => report.target,
  },
  {
    key: 'reason',
    header: 'Reason',
    render: (report: DecoderFeedback & { target: string }) => report.reason ?? '—',
  },
  {
    key: 'note',
    header: 'Details',
    render: (report: DecoderFeedback & { target: string }) => report.note ?? '—',
  },
];

const REQUEST_COLUMNS = [
  { key: 'date', header: 'Date', render: (request: CodeRequest) => formatShortDate(request.createdAt) },
  {
    key: 'code',
    header: 'Code',
    render: (request: CodeRequest) => `${request.brand} ${request.code}`,
  },
  { key: 'category', header: 'Type', render: (request: CodeRequest) => request.category ?? '—' },
  { key: 'model', header: 'Model', render: (request: CodeRequest) => request.model ?? '—' },
];

export function ContentSettings(): React.JSX.Element {
  const { DataTable, DateField, FormError, SelectField, TextAreaField, TextField, createLayoutStyles } =
    useSettingsWebChrome();
  const layout = createLayoutStyles(usePalette());
  const vm = usePublishCode();
  const field = (key: keyof typeof vm.form) => ({
    value: vm.form[key],
    onChange: (value: string) => vm.setField(key, value),
  });

  return (
    <View style={layout.section}>
      <AppCard style={layout.formCard}>
        <AppText variant="titleSm">Publish an error code</AppText>
        <AppText variant="caption" tone="muted">
          {vm.errorCodesCount} published • {vm.helpfulCount} marked helpful. Publish only checks
          from a verified source. Never include sealed electrical parts, refrigerants or bypassing
          safety devices.
        </AppText>
        <div className="hk-form">
          <TextField label="Category" required placeholder="Dishwasher" {...field('category')} />
          <TextField label="Brand" required {...field('brand')} />
          <TextField label="Model" hint="Leave empty if not confirmed" {...field('model')} />
          {vm.form.model.trim() ? (
            <SelectField
              label="Model match"
              options={MATCH_OPTIONS}
              value={vm.modelMatch}
              onChange={(value: string) => vm.setModelMatch(value as ApplicabilityLevel)}
            />
          ) : null}
          <TextField label="Error code" required placeholder="F5" {...field('code')} />
          <SelectField
            label="Severity"
            options={SEVERITY_OPTIONS}
            value={vm.severity}
            onChange={(value: string) =>
              vm.setSeverity(value as PublishErrorCodeInput['severity'])
            }
          />
          <TextField label="Fault title" required {...field('title')} />
          <TextField label="Source reference" required {...field('sourceReference')} />
          <TextField
            label="Official support page"
            type="url"
            placeholder="https://"
            {...field('manualUrl')}
          />
          <DateField label="Reviewed on" required {...field('lastReviewedDate')} />
          <TextAreaField label="What the code means" required wide {...field('explanation')} />
          <TextAreaField
            label="Possible causes"
            hint="One per line"
            required
            wide
            {...field('possibleCauses')}
          />
          <TextAreaField
            label="Safe user checks"
            hint="One per line, in order"
            required
            wide
            {...field('safeChecks')}
          />
          <TextAreaField
            label="When to call a technician"
            required
            wide
            {...field('escalationGuidance')}
          />
        </div>
        <FormError message={vm.errorMsg} />
        <AppButton
          label="Publish to Decoder"
          loading={vm.isPending}
          style={layout.startBtn}
          onPress={vm.handlePublishCode}
        />
      </AppCard>
      {vm.problemReports.length ? (
        <AppCard style={layout.card}>
          <AppText variant="titleSm">Reported problems</AppText>
          <DataTable
            caption="Reported problems"
            columns={REPORT_COLUMNS}
            rows={vm.problemReports}
            getRowKey={(report: DecoderFeedback) => report.id}
          />
        </AppCard>
      ) : null}
      {vm.codeRequests.length ? (
        <AppCard style={layout.card}>
          <AppText variant="titleSm">Requested codes</AppText>
          <DataTable
            caption="Requested codes"
            columns={REQUEST_COLUMNS}
            rows={vm.codeRequests}
            getRowKey={(request: CodeRequest) => request.id}
          />
        </AppCard>
      ) : null}
      <AppCard style={layout.card}>
        <AppText variant="titleSm">Audit log</AppText>
        <DataTable
          caption="Content changes"
          columns={AUDIT_COLUMNS}
          rows={vm.auditLogs}
          getRowKey={(log: AuditLogEntry) => log.id}
        />
      </AppCard>
    </View>
  );
}
