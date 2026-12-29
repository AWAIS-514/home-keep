import React from 'react';
import { View } from 'react-native';

import {
  describeApplicability,
  type ErrorCodeResult,
  formatShortDate,
  type TroubleshootingStep,
} from '@homekeep/shared';
import { AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { buildDecoderBrandPath } from '@homekeep/navigation';

import { useDecoderWebChrome } from './components/web-chrome';
import { DecoderActions } from './decoder-actions.web';
import { DecoderBreadcrumbs, SampleNotice } from './decoder-parts.web';

const SEVERITY = {
  low: { label: 'Low severity', tone: 'neutral' },
  medium: { label: 'Medium severity', tone: 'copper' },
  high: { label: 'High severity', tone: 'danger' },
} as const;

export function DecoderCodePage({
  entries,
}: {
  entries: readonly ErrorCodeResult[];
}): React.JSX.Element | null {
  const chrome = useDecoderWebChrome();
  const layout = chrome.createLayoutStyles(usePalette());
  const { path, query, navigate } = chrome.useNavigation();
  const { PageHeader, TextField } = chrome;
  const model = query.get('model') ?? '';
  const [first] = entries;
  if (!first) return null;

  const handleModelChange = (value: string) =>
    navigate(value ? `${path}?model=${encodeURIComponent(value)}` : path, {
      replace: true,
      keepFocus: true,
    });

  return (
    <View style={layout.section}>
      <DecoderBreadcrumbs
        trail={[
          { label: 'Error Decoder', to: '/decoder' },
          { label: first.brand, to: buildDecoderBrandPath(first.brand) },
        ]}
        current={first.code}
      />
      <PageHeader eyebrow="Error decoder" title={`${first.brand} ${first.code} Error Code`} />
      <div className="hk-field-narrow">
        <TextField
          label="Your model number"
          hint="Shows whether this result is listed for your model"
          value={model}
          onChange={handleModelChange}
        />
      </div>
      {entries.map((entry) => (
        <DecoderResult key={entry.id} entry={entry} model={model} />
      ))}
    </View>
  );
}

function DecoderResult({
  entry,
  model,
}: {
  entry: ErrorCodeResult;
  model: string;
}): React.JSX.Element {
  const chrome = useDecoderWebChrome();
  const layout = chrome.createLayoutStyles(usePalette());
  const { DetailList } = chrome;
  const applicability = describeApplicability(entry, model);
  const severity = SEVERITY[entry.severity];
  const steps = [...entry.safeChecks].sort((a, b) => a.sequence - b.sequence);
  const ownSteps = steps.filter((s) => !s.requiresQualifiedTechnician);
  const technicianSteps = steps.filter((s) => s.requiresQualifiedTechnician);

  return (
    <View style={layout.section}>
      {entry.isSample ? <SampleNotice /> : null}
      {entry.severity === 'high' ? (
        <AppCard variant="copperSoft">
          <AppText variant="bodyStrong" tone="danger">
            Stop using the appliance and contact a qualified technician.
          </AppText>
        </AppCard>
      ) : null}
      <div className="hk-split">
        <div>
          <AppCard style={layout.formCard}>
            <AppText variant="titleMd" role="heading" aria-level={2}>
              {entry.title}
            </AppText>
            <View style={layout.linkRow}>
              <StatusPill label={severity.label} tone={severity.tone} />
              <StatusPill
                label={applicability.label}
                tone={applicability.isConfirmed ? 'sage' : 'copper'}
              />
            </View>
            <AppText variant="body">{entry.explanation}</AppText>
          </AppCard>

          <AppCard style={layout.card}>
            <AppText variant="titleSm" role="heading" aria-level={3}>
              Safe checks you can do
            </AppText>
            <AppText variant="caption" tone="muted">
              Stop if anything looks damaged, hot or wet near electrics.
            </AppText>
            <StepList steps={ownSteps} />
          </AppCard>

          <AppCard variant="copperSoft" style={layout.card}>
            <AppText variant="titleSm" tone="copper" role="heading" aria-level={3}>
              When to call a qualified technician
            </AppText>
            <AppText variant="body">{entry.escalationGuidance}</AppText>
            {technicianSteps.length ? (
              <>
                <AppText variant="bodyStrong">Leave these to the technician:</AppText>
                <StepList steps={technicianSteps} />
              </>
            ) : null}
          </AppCard>
        </div>
        <div>
          <AppCard style={layout.card}>
            <AppText variant="titleSm" role="heading" aria-level={3}>
              Possible causes
            </AppText>
            <ul className="hk-list">
              {entry.possibleCauses.map((cause) => (
                <li key={cause}>
                  <AppText variant="body">{cause}</AppText>
                </li>
              ))}
            </ul>
          </AppCard>

          <DecoderActions entry={entry} />

          <AppCard style={layout.card}>
            <DetailList
              rows={[
                ['Appliance type', entry.category],
                ['Source', entry.sourceReference],
                ['Last reviewed', formatShortDate(entry.lastReviewedDate)],
                [
                  'Manuals',
                  entry.manualUrl ? (
                    <a href={entry.manualUrl} target="_blank" rel="noreferrer">
                      {entry.brand} official support<span className="hk-hidden"> (new tab)</span>
                    </a>
                  ) : undefined,
                ],
              ]}
            />
          </AppCard>
        </div>
      </div>
    </View>
  );
}

function StepList({ steps }: { steps: readonly TroubleshootingStep[] }): React.JSX.Element {
  return (
    <ol className="hk-list">
      {steps.map((step) => (
        <li key={step.id}>
          <AppText variant="body">{step.instruction}</AppText>
          {step.safetyNote ? (
            <AppText variant="bodyStrong" tone="danger">
              {' '}
              {step.safetyNote}
            </AppText>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
