import { useEffect, useState } from 'react';

import {
  buildRecordTable,
  buildSpendReport,
  type ExportKind,
  filterSpendEntries,
  formatShortDate,
  getServiceErrorMessage,
  getSpendEntries,
  getSpendEntryTable,
  getTodayIso,
  REPORT_NOTE,
  type ReportDocument,
  toCsvRows,
  totalSpend,
  totalSpendByItem,
  useHomeKeepDataStore,
  type Workspace,
} from '@homekeep/shared';

import { getPeriodStart } from './helpers/get-period-start.helper';
import { ALL_HOUSEHOLDS, type Period } from './types/report-period.types';
import { useCurrentWorkspace } from './hooks/use-current-workspace';
import { useReportsWebChrome } from './components/web-chrome';

const unique = (values: string[]): string[] => [...new Set(values)].sort();

export function useReportsView() {
  const { downloadCsv, downloadPdf, services, showToast } = useReportsWebChrome();
  const current = useCurrentWorkspace();
  const households = useHomeKeepDataStore((s) => s.households);
  const { householdId } = current;
  const [scope, setScope] = useState(householdId);
  const [others, setOthers] = useState<Workspace[]>([]);
  const [loadError, setLoadError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [period, setPeriodState] = useState<Period>('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [category, setCategory] = useState('');
  const [currency, setCurrency] = useState('');
  const [exportKind, setExportKind] = useState<ExportKind | 'spending'>('spending');

  const otherIds = households
    .map((h) => h.id)
    .filter((id) => id !== householdId && (scope === ALL_HOUSEHOLDS || scope === id))
    .join();
  useEffect(() => {
    let isActive = true;
    setLoadError('');
    setOthers([]);
    setIsLoading(Boolean(otherIds));
    if (!otherIds) return undefined;
    Promise.all(otherIds.split(',').map((id) => services.household.readRecords(id)))
      .then(
        (found) => isActive && setOthers(found),
        (error: unknown) => isActive && setLoadError(getServiceErrorMessage(error)),
      )
      .finally(() => isActive && setIsLoading(false));
    return () => {
      isActive = false;
    };
  }, [otherIds, services.household]);

  const isMany = scope === ALL_HOUSEHOLDS;
  const included: Workspace[] = [
    ...(isMany || scope === householdId ? [current] : []),
    ...others.filter((w) => isMany || w.householdId === scope),
  ];
  const allEntries = included.flatMap((workspace) =>
    getSpendEntries(workspace).map((entry) => ({
      ...entry,
      id: `${workspace.householdId}-${entry.id}`,
      household: isMany ? workspace.householdName : undefined,
    })),
  );
  const filters = { from, to, category, currency };
  const entries = filterSpendEntries(allEntries, filters);
  const periodError = from && to && from > to ? 'The first day is after the last day.' : '';

  const setPeriod = (next: Period) => {
    setPeriodState(next);
    if (next === 'custom') return;
    setFrom(getPeriodStart(next));
    setTo('');
  };

  const setCustom = (patch: { from?: string; to?: string }) => {
    setPeriodState('custom');
    if (patch.from !== undefined) setFrom(patch.from);
    if (patch.to !== undefined) setTo(patch.to);
  };

  const describePeriod = (): string => {
    if (from && to) return `${formatShortDate(from)} to ${formatShortDate(to)}`;
    if (from) return `From ${formatShortDate(from)}`;
    return to ? `Up to ${formatShortDate(to)}` : 'All dates';
  };

  const details = [
    `Household: ${included.map((w) => w.householdName).join(', ')}`,
    `Period: ${describePeriod()}`,
    `Category: ${category || 'All'}. Currency: ${currency || 'All'}.`,
    `Created on ${formatShortDate(getTodayIso())}`,
  ];

  const buildExport = (): { name: string; report: ReportDocument } => {
    if (exportKind === 'spending') {
      return { name: 'spending', report: buildSpendReport(entries, details) };
    }
    const table = buildRecordTable(
      exportKind,
      included.map((w) => ({ name: w.householdName, records: w })),
      filters,
    );
    return {
      name: exportKind,
      report: { title: 'Household records', details, note: REPORT_NOTE, tables: [table] },
    };
  };
  const toFileName = (name: string, type: string) => `homekeep-${name}-${getTodayIso()}.${type}`;

  const handleExportCsv = () => {
    const { name, report } = buildExport();
    const table = exportKind === 'spending' ? getSpendEntryTable(entries) : report.tables[0];
    if (!table) return;
    const fileName = toFileName(name, 'csv');
    downloadCsv(fileName, toCsvRows(table));
    showToast(`Downloaded ${fileName}`);
  };

  const handleExportPdf = () => {
    const { name, report } = buildExport();
    const fileName = toFileName(name, 'pdf');
    showToast(
      downloadPdf(fileName, report)
        ? `Downloaded ${fileName}`
        : 'Choose “Save as PDF” in the print window.',
    );
  };

  return {
    households,
    scope,
    setScope,
    period,
    setPeriod,
    from,
    to,
    setCustom,
    category,
    setCategory,
    categories: unique([...allEntries.map((e) => e.category), category].filter(Boolean)),
    currency,
    setCurrency,
    currencies: unique([...allEntries.map((e) => e.currency), currency].filter(Boolean)),
    hasRecords: included.some(
      (w) => w.appliances.length + w.purchases.length + w.repairs.length > 0,
    ),
    totals: totalSpend(entries),
    byItem: totalSpendByItem(entries),
    leftOutCount: from || to ? allEntries.filter((e) => !e.date).length : 0,
    errorMsg: loadError || periodError,
    canExport: !loadError && !periodError && !isLoading,
    isLoading,
    exportKind,
    setExportKind,
    handleExportCsv,
    handleExportPdf,
  };
}
