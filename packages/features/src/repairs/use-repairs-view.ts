import { useState } from 'react';

import { isOpenRepair, useHomeKeepDataStore } from '@homekeep/shared';

import type { RepairStateFilter } from './types/repair-list.types';
import { ISSUES_PATH } from './repair-options';
import { useRepairsWebChrome } from './components/web-chrome';

export function useRepairsView() {
  const { useNavigation } = useRepairsWebChrome();
  const { navigate, query } = useNavigation();
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const repairs = useHomeKeepDataStore((s) => s.repairs);
  const issues = useHomeKeepDataStore((s) => s.issues);
  const [state, setState] = useState<RepairStateFilter>('all');
  const [isReporting, setIsReporting] = useState(false);
  const [isAddingRepair, setIsAddingRepair] = useState(false);
  const showsIssues = query.get('view') === 'issues';

  const matches = (isOpen: boolean) => state === 'all' || isOpen === (state === 'open');
  const visibleRepairs = repairs.filter((r) => matches(isOpenRepair(r)));
  const visibleIssues = issues.filter((i) => matches(i.status === 'open'));
  const total = showsIssues ? issues.length : repairs.length;
  const visible = showsIssues ? visibleIssues.length : visibleRepairs.length;

  return {
    appliances,
    repairs,
    issues,
    state,
    setState,
    isReporting,
    setIsReporting,
    isAddingRepair,
    setIsAddingRepair,
    showsIssues,
    visibleRepairs,
    visibleIssues,
    total,
    visible,
    navigate,
    issuesPath: ISSUES_PATH,
  };
}
