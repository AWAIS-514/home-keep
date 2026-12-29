import React, { useState } from 'react';
import { View } from 'react-native';

import { type Appliance, useHomeKeepDataStore } from '@homekeep/shared';
import { AppButton, usePalette } from '@homekeep/ui';

import { ApplianceEmptyNote } from './appliance-empty-note.web';
import { useAppliancesWebChrome } from './components/web-chrome';

export function ApplianceIssues({ appliance }: { appliance: Appliance }): React.JSX.Element {
  const { IssueDialog, IssueList, createLayoutStyles, useNavigation } = useAppliancesWebChrome();
  const layout = createLayoutStyles(usePalette());
  const { navigate } = useNavigation();
  const allIssues = useHomeKeepDataStore((s) => s.issues);
  const issues = allIssues.filter((issue) => issue.applianceId === appliance.id);
  const [isReporting, setIsReporting] = useState(false);
  return (
    <>
      {issues.length ? (
        <IssueList issues={issues} />
      ) : (
        <ApplianceEmptyNote>No issues recorded.</ApplianceEmptyNote>
      )}
      <View style={layout.linkRow}>
        <AppButton label="Report Issue" onPress={() => setIsReporting(true)} />
        <AppButton
          label="Look Up an Error Code"
          variant="secondary"
          onPress={() => navigate('/decoder')}
        />
      </View>
      {isReporting ? (
        <IssueDialog applianceId={appliance.id} onClose={() => setIsReporting(false)} />
      ) : null}
    </>
  );
}
