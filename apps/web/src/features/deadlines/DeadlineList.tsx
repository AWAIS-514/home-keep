import React from 'react';
import { View } from 'react-native';

import {
  type Deadline,
  formatShortDate,
  getDaysRemaining,
  getRegionLocale,
  radii,
  spacing,
} from '@homekeep/shared';
import { AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { WebLink } from '../../components';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { DEADLINE_TYPE_LABELS, describeDaysLeft } from './deadlineLabels';

function DateTile({ date }: { date: string }): React.JSX.Element {
  const palette = usePalette();
  const month = new Date(`${date.slice(0, 10)}T00:00:00Z`).toLocaleDateString(getRegionLocale(), {
    month: 'short',
    timeZone: 'UTC',
  });
  return (
    // The full date is part of the text beside it.
    <View
      aria-hidden
      style={{
        width: 44,
        flexShrink: 0,
        alignItems: 'center',
        paddingVertical: spacing.xs,
        borderRadius: radii.sm,
        backgroundColor: palette.surfaceElevated,
      }}
    >
      <AppText variant="eyebrow" tone="copper">
        {month}
      </AppText>
      <AppText variant="titleSm">{date.slice(8, 10)}</AppText>
    </View>
  );
}

export function DeadlineList({ deadlines }: { deadlines: readonly Deadline[] }): React.JSX.Element {
  return (
    <AppCard padded={false} style={{ overflow: 'hidden' }}>
      <DeadlineRows deadlines={deadlines} />
    </AppCard>
  );
}

/** The rows alone, for a card that already has a title. */
export function DeadlineRows({
  deadlines,
  isNarrow = false,
}: {
  deadlines: readonly Deadline[];
  /** Puts the time left under the text, for a side column. */
  isNarrow?: boolean;
}): React.JSX.Element {
  const palette = usePalette();
  const layout = createWebLayoutStyles(palette);
  return (
    <>
      {deadlines.map((deadline, index) => {
        const days = getDaysRemaining(deadline.date);
        const timeLeft = (
          <StatusPill
            label={describeDaysLeft(days)}
            tone={days < 0 ? 'danger' : days <= 7 ? 'copper' : 'neutral'}
          />
        );
        return (
          <WebLink
            key={deadline.key}
            to={deadline.path}
            className="hk-row"
            style={{ borderRadius: 0 }}
          >
            <View
              style={[layout.rowBetween, layout.listRow, index > 0 ? layout.listDivider : null]}
            >
              <View style={[layout.linkRow, { flex: 1, flexWrap: 'nowrap', gap: spacing.md }]}>
                <DateTile date={deadline.date} />
                <View style={layout.compactGap}>
                  <AppText variant="bodyStrong">{deadline.title}</AppText>
                  <AppText variant="caption" tone="muted">
                    {DEADLINE_TYPE_LABELS[deadline.recordType]}
                    {deadline.party ? ` • ${deadline.party}` : ''} •{' '}
                    {formatShortDate(deadline.date)}
                    {deadline.isEstimated ? ' (estimated)' : ''}
                  </AppText>
                  {isNarrow ? <View style={{ paddingTop: spacing.xs }}>{timeLeft}</View> : null}
                </View>
              </View>
              {isNarrow ? null : timeLeft}
            </View>
          </WebLink>
        );
      })}
    </>
  );
}
