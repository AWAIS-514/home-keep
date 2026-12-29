import React from 'react';
import { View } from 'react-native';

import {
  EXPORT_KINDS,
  EXPORT_LABELS,
  type ExportKind,
  formatCurrency,
  REPORT_NOTE,
  type SpendTotals,
} from '@homekeep/shared';
import { AppButton, AppCard, AppText, ProgressBar, usePalette } from '@homekeep/ui';

import { ALL_HOUSEHOLDS, type Period } from './types/report-period.types';
import { useReportsWebChrome } from './components/web-chrome';
import { SpendTiles } from './spend-tiles.web';
import { useReportsView } from './use-reports-view';

const PERIODS: readonly { value: Period; label: string }[] = [
  { value: 'all', label: 'All dates' },
  { value: 'year', label: 'This year' },
  { value: '12-months', label: 'Last 12 months' },
  { value: '30-days', label: 'Last 30 days' },
  { value: 'custom', label: 'Own dates' },
];

const EXPORT_OPTIONS = [
  { value: 'spending', label: 'Spending report' },
  ...EXPORT_KINDS.map((kind) => ({
    value: kind,
    label: `List of ${EXPORT_LABELS[kind].toLowerCase()}`,
  })),
];

type AmountKey = 'purchases' | 'repairs' | 'maintenance' | 'total';
const amountColumn = <T extends SpendTotals>(key: AmountKey, header: string) => ({
  key,
  header,
  align: 'end' as const,
  render: (row: T) => formatCurrency(row[key], row.currency),
});
const getAmountColumns = <T extends SpendTotals>() => [
  amountColumn<T>('purchases', 'Purchases'),
  amountColumn<T>('repairs', 'Repairs'),
  amountColumn<T>('maintenance', 'Maintenance'),
  amountColumn<T>('total', 'Total'),
];

type ItemTotals = SpendTotals & { item: string; category: string };

const getItemColumns = (totals: readonly SpendTotals[]) => [
  {
    key: 'item',
    header: 'Product',
    render: (row: ItemTotals) => <AppText variant="bodyStrong">{row.item}</AppText>,
  },
  { key: 'category', header: 'Category', render: (row: ItemTotals) => row.category },
  {
    key: 'share',
    header: 'Share',
    render: (row: ItemTotals) => {
      const sum = totals.find((t) => t.currency === row.currency)?.total ?? 0;
      const percent = sum > 0 ? Math.round((row.total / sum) * 100) : 0;
      return (
        <View style={{ width: 120, gap: 6 }}>
          <AppText variant="mono" tone="muted">
            {percent}%
          </AppText>
          <ProgressBar value={percent} tone="copper" />
        </View>
      );
    },
  },
  ...getAmountColumns<ItemTotals>(),
];

const toOptions = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

export function ReportsView(): React.JSX.Element {
  const {
    ChoicePills,
    DataTable,
    DateField,
    FormError,
    PageHeader,
    SectionCard,
    SelectField,
    StateMessage,
    createLayoutStyles,
  } = useReportsWebChrome();
  const layout = createLayoutStyles(usePalette());
  const vm = useReportsView();

  const renderTotals = () => {
    if (vm.isLoading) {
      return (
        <AppText variant="body" tone="muted">
          Loading records…
        </AppText>
      );
    }
    if (!vm.hasRecords) {
      return (
        <StateMessage
          title="No spending recorded yet"
          message="Purchases, repairs and completed maintenance will be added up here."
        />
      );
    }
    if (vm.totals.length === 0) {
      return (
        <AppText variant="body" tone="muted">
          No spending matches these filters.
        </AppText>
      );
    }
    return (
      <>
        {vm.totals.map((row) => (
          <SpendTiles key={row.currency} totals={row} />
        ))}
        <SectionCard title="Ownership cost by product" description={REPORT_NOTE}>
          <DataTable
            caption="Recorded cost of each product"
            columns={getItemColumns(vm.totals)}
            rows={vm.byItem}
            getRowKey={(row: ItemTotals) => `${row.currency}-${row.category}-${row.item}`}
          />
        </SectionCard>
      </>
    );
  };

  return (
    <View style={layout.section}>
      <PageHeader
        eyebrow="Ownership analytics"
        title="Reports"
        description="What you recorded for purchases, repairs and maintenance"
      />
      <AppCard style={layout.formCard}>
        <ChoicePills
          label="Period"
          options={PERIODS}
          value={vm.period}
          onChange={(period: string) => vm.setPeriod(period as Period)}
        />
        <div className="hk-form">
          {vm.households.length > 1 ? (
            <SelectField
              label="Household"
              options={[
                ...vm.households.map((h) => ({ value: h.id, label: h.name })),
                { value: ALL_HOUSEHOLDS, label: 'All my households' },
              ]}
              value={vm.scope}
              onChange={vm.setScope}
            />
          ) : null}
          {vm.period === 'custom' ? (
            <>
              <DateField
                label="First day"
                value={vm.from}
                onChange={(from: string) => vm.setCustom({ from })}
              />
              <DateField
                label="Last day"
                value={vm.to}
                onChange={(to: string) => vm.setCustom({ to })}
              />
            </>
          ) : null}
          <SelectField
            label="Category"
            placeholder="All categories"
            options={toOptions(vm.categories)}
            value={vm.category}
            onChange={vm.setCategory}
          />
          <SelectField
            label="Currency"
            placeholder="All currencies"
            options={toOptions(vm.currencies)}
            value={vm.currency}
            onChange={vm.setCurrency}
          />
        </div>
        <FormError message={vm.errorMsg} />
        {vm.leftOutCount > 0 ? (
          <AppText variant="caption" tone="muted">
            {vm.leftOutCount === 1 ? '1 amount has' : `${vm.leftOutCount} amounts have`} no date and
            {vm.leftOutCount === 1 ? ' is' : ' are'} left out while a period is chosen.
          </AppText>
        ) : null}
      </AppCard>

      {renderTotals()}

      {vm.hasRecords ? (
        <AppCard style={layout.formCard}>
          <AppText variant="titleSm">Export</AppText>
          <div className="hk-field-narrow">
            <SelectField
              label="What to export"
              options={EXPORT_OPTIONS}
              value={vm.exportKind}
              onChange={(kind: string) => vm.setExportKind(kind as ExportKind | 'spending')}
            />
          </div>
          <AppText variant="caption" tone="muted">
            Uses the filters above and contains only records you are allowed to see.
          </AppText>
          <View style={layout.linkRow}>
            <AppButton label="Download PDF" disabled={!vm.canExport} onPress={vm.handleExportPdf} />
            <AppButton
              label="Download CSV"
              variant="secondary"
              disabled={!vm.canExport}
              onPress={vm.handleExportCsv}
            />
          </View>
        </AppCard>
      ) : null}
    </View>
  );
}
