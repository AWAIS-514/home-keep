import React from 'react';
import { View } from 'react-native';

import {
  type Deadline,
  describeDaysLeft,
  formatShortDate,
  getDaysRemaining,
  spacing,
} from '@homekeep/shared';
import { AppText, StatusPill, usePalette } from '@homekeep/ui';

import { DateTile } from './date-tile.web';
import { DEADLINE_TYPE_LABELS } from './deadline-type-labels';
import { useDeadlinesWebChrome } from './components/web-chrome';

/** The rows alone, for a card that already has a title. */
export function DeadlineRows({
  deadlines,
  isNarrow = false,
}: {
  deadlines: readonly Deadline[];
  /** Puts the time left under the text, for a side column. */
  isNarrow?: boolean;
}): React.JSX.Element {
  const { WebLink, createLayoutStyles } = useDeadlinesWebChrome();
  const palette = usePalette();
  const layout = createLayoutStyles(palette);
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
