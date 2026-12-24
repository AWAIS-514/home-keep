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

import {
  DataTable,
  DateField,
  FormError,
  SelectField,
  type TableColumn,
  TextAreaField,
  TextField,
} from '../../components';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { usePublishCode } from './usePublishCode';

const SEVERITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
] as const;

const MATCH_OPTIONS = (['exact_model', 'model_family'] as const).map((value) => ({
  value,
  label: getApplicabilityLabel(value),
}));

const AUDIT_COLUMNS: readonly TableColumn<AuditLogEntry>[] = [
  { key: 'date', header: 'Date', render: (log) => formatShortDate(log.timestamp) },
  { key: 'actor', header: 'Who', render: (log) => log.actor },
  { key: 'action', header: 'Action', render: (log) => log.action },
  { key: 'target', header: 'Record', render: (log) => log.target },
];

const REPORT_COLUMNS: readonly TableColumn<DecoderFeedback & { target: string }>[] = [
  { key: 'date', header: 'Date', render: (report) => formatShortDate(report.createdAt) },
  { key: 'code', header: 'Code', render: (report) => report.target },
  { key: 'reason', header: 'Reason', render: (report) => report.reason ?? '—' },
  { key: 'note', header: 'Details', render: (report) => report.note ?? '—' },
];

const REQUEST_COLUMNS: readonly TableColumn<CodeRequest>[] = [
  { key: 'date', header: 'Date', render: (request) => formatShortDate(request.createdAt) },
  { key: 'code', header: 'Code', render: (request) => `${request.brand} ${request.code}` },
  { key: 'category', header: 'Type', render: (request) => request.category ?? '—' },
  { key: 'model', header: 'Model', render: (request) => request.model ?? '—' },
];

export function ContentSettings(): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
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
              onChange={(value) => vm.setModelMatch(value as ApplicabilityLevel)}
            />
          ) : null}
          <TextField label="Error code" required placeholder="F5" {...field('code')} />
          <SelectField
            label="Severity"
            options={SEVERITY_OPTIONS}
            value={vm.severity}
            onChange={(value) => vm.setSeverity(value as PublishErrorCodeInput['severity'])}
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
            getRowKey={(report) => report.id}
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
            getRowKey={(request) => request.id}
          />
        </AppCard>
      ) : null}
      <AppCard style={layout.card}>
        <AppText variant="titleSm">Audit log</AppText>
        <DataTable
          caption="Content changes"
          columns={AUDIT_COLUMNS}
          rows={vm.auditLogs}
          getRowKey={(log) => log.id}
        />
      </AppCard>
    </View>
  );
}
