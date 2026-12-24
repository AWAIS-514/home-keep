import type { Workspace } from '../api/schemas';
import type { CsvCell } from './csv';
import { formatShortDate } from './dates';
import { isOpenTask, getMaintenanceCost } from './maintenance';
import { formatCurrency } from './money';
import { getPurchaseItems, getPurchaseReturn } from './purchases';
import { getRepairTitle } from './repairs';
import {
  filterSpendEntries,
  type SpendEntry,
  type SpendFilters,
  totalSpend,
  totalSpendByItem,
  UNLINKED_CATEGORY,
} from './spend';

export type ReportCell = string | number | undefined;

export interface ReportColumn {
  label: string;
  /** Money uses the currency in the row's own Currency column. */
  kind?: 'text' | 'date' | 'money';
  /** Room it gets on paper compared with the other columns. */
  weight?: number;
  /** Left out on paper, where amounts already show their currency. */
  isCsvOnly?: boolean;
}

export interface ReportTable {
  title: string;
  columns: ReportColumn[];
  rows: ReportCell[][];
}

export interface ReportDocument {
  title: string;
  /** What the report covers, one line each. */
  details: string[];
  note: string;
  tables: ReportTable[];
}

export const REPORT_NOTE =
  'Based only on information entered by users. It may be incomplete and is not a financial statement. Currencies are totalled separately and are not converted.';

const CURRENCY_COLUMN: ReportColumn = { label: 'Currency', isCsvOnly: true };
const money = (label: string): ReportColumn => ({ label, kind: 'money', weight: 1.1 });

export function formatReportCell(
  column: ReportColumn & { index: number },
  row: ReportCell[],
  table: Pick<ReportTable, 'columns'>,
): string {
  const cell = row[column.index];
  if (cell === undefined || cell === '') return '';
  if (column.kind === 'date') return formatShortDate(String(cell));
  if (column.kind === 'money' && typeof cell === 'number') {
    const currency = row[table.columns.findIndex((c) => c.label === CURRENCY_COLUMN.label)];
    return formatCurrency(cell, String(currency));
  }
  return String(cell);
}

/** Plain values for a spreadsheet: dates as YYYY-MM-DD and amounts as numbers. */
export const toCsvRows = ({ columns, rows }: ReportTable): CsvCell[][] => [
  columns.map((column) => column.label),
  ...rows,
];

const SPEND_LABELS = {
  purchases: 'Purchase',
  repairs: 'Repair',
  maintenance: 'Maintenance',
} as const;

export function getSpendEntryTable(entries: readonly SpendEntry[]): ReportTable {
  const hasHouseholds = entries.some((entry) => entry.household);
  return {
    title: 'Recorded amounts',
    columns: [
      { label: 'Date', kind: 'date', weight: 1.1 },
      { label: 'Type', weight: 1.1 },
      { label: 'Item', weight: 2 },
      { label: 'Category', weight: 1.4 },
      { label: 'Details', weight: 2 },
      ...(hasHouseholds ? [{ label: 'Household', weight: 1.4 }] : []),
      CURRENCY_COLUMN,
      money('Amount'),
    ],
    rows: entries.map((entry) => [
      entry.date,
      SPEND_LABELS[entry.kind],
      entry.item,
      entry.category,
      entry.detail,
      ...(hasHouseholds ? [entry.household] : []),
      entry.currency,
      entry.amount,
    ]),
  };
}

export function buildSpendReport(
  entries: readonly SpendEntry[],
  details: string[],
): ReportDocument {
  const amounts = [
    CURRENCY_COLUMN,
    money('Purchases'),
    money('Repairs'),
    money('Maintenance'),
    money('Total'),
  ];
  return {
    title: 'Household spending report',
    details,
    note: REPORT_NOTE,
    tables: [
      {
        title: 'Totals by currency',
        columns: [{ label: 'Totals in' }, ...amounts],
        rows: totalSpend(entries).map((t) => [
          t.currency,
          t.currency,
          t.purchases,
          t.repairs,
          t.maintenance,
          t.total,
        ]),
      },
      {
        title: 'Ownership cost by product',
        columns: [{ label: 'Item', weight: 2 }, { label: 'Category', weight: 1.4 }, ...amounts],
        rows: totalSpendByItem(entries).map((t) => [
          t.item,
          t.category,
          t.currency,
          t.purchases,
          t.repairs,
          t.maintenance,
          t.total,
        ]),
      },
      getSpendEntryTable(entries),
    ],
  };
}

export const EXPORT_KINDS = [
  'appliances',
  'purchases',
  'coverage',
  'repairs',
  'maintenance',
] as const;
export type ExportKind = (typeof EXPORT_KINDS)[number];

export const EXPORT_LABELS: Readonly<Record<ExportKind, string>> = {
  appliances: 'Appliances',
  purchases: 'Purchases',
  coverage: 'Warranties and returns',
  repairs: 'Repairs',
  maintenance: 'Maintenance',
};

type ExportSource = Pick<Workspace, 'appliances' | 'purchases' | 'repairs' | 'maintenance'>;

interface ExportRow {
  date?: string;
  category?: string;
  currency?: string;
  cells: ReportCell[];
}

const DATE = (label: string): ReportColumn => ({ label, kind: 'date', weight: 1.1 });
const COLUMNS: Readonly<Record<ExportKind, ReportColumn[]>> = {
  appliances: [
    { label: 'Name', weight: 1.6 },
    { label: 'Category' },
    { label: 'Brand' },
    { label: 'Model' },
    { label: 'Serial number' },
    { label: 'Room' },
    { label: 'Status' },
    DATE('Bought on'),
    CURRENCY_COLUMN,
    money('Price'),
  ],
  purchases: [
    DATE('Date'),
    { label: 'Seller', weight: 1.3 },
    { label: 'Items', weight: 2.2 },
    { label: 'Order reference' },
    DATE('Return by'),
    CURRENCY_COLUMN,
    money('Total'),
  ],
  coverage: [
    { label: 'Appliance', weight: 1.4 },
    { label: 'Record' },
    { label: 'Provider or policy', weight: 1.8 },
    DATE('From'),
    DATE('Until'),
  ],
  repairs: [
    DATE('Visit'),
    { label: 'Appliance', weight: 1.4 },
    { label: 'Repair', weight: 1.8 },
    { label: 'Status' },
    { label: 'Technician', weight: 1.2 },
    CURRENCY_COLUMN,
    money('Total'),
  ],
  maintenance: [
    DATE('Due'),
    DATE('Finished'),
    { label: 'Appliance', weight: 1.4 },
    { label: 'Task', weight: 1.8 },
    { label: 'Status' },
    CURRENCY_COLUMN,
    money('Cost'),
  ],
};

const toWords = (value: string): string => value.replace(/_/g, ' ');

function getExportRows(kind: ExportKind, source: ExportSource): ExportRow[] {
  const { appliances, purchases, repairs, maintenance } = source;
  const find = (id: string) => appliances.find((a) => a.id === id);
  switch (kind) {
    case 'appliances':
      return appliances.map((a) => ({
        date: a.purchaseDate,
        category: a.category,
        currency: a.currency,
        cells: [
          a.name,
          a.category,
          a.brand,
          a.model,
          a.serialNumber,
          a.roomLocation,
          a.status === 'active' ? 'in use' : toWords(a.status),
          a.purchaseDate,
          a.currency,
          a.purchasePrice,
        ],
      }));
    case 'purchases':
      return purchases.map((p) => ({
        date: p.purchaseDate,
        // Known only when everything linked is of one category.
        category:
          [...new Set(p.linkedApplianceIds.map((id) => find(id)?.category))].join() ||
          UNLINKED_CATEGORY,
        currency: p.currency,
        cells: [
          p.purchaseDate,
          p.seller,
          getPurchaseItems(p)
            .map((item) => (item.quantity > 1 ? `${item.quantity} x ${item.name}` : item.name))
            .join(', '),
          p.orderReference,
          getPurchaseReturn(p, appliances)?.deadlineDate,
          p.currency,
          p.price,
        ],
      }));
    case 'coverage':
      return appliances.flatMap((a) => [
        ...(a.warranty
          ? [
              {
                date: a.warranty.endDate,
                category: a.category,
                currency: a.currency,
                cells: [
                  a.name,
                  'Warranty',
                  a.warranty.provider,
                  a.warranty.startDate,
                  a.warranty.endDate,
                ],
              },
            ]
          : []),
        ...(a.returnWindow
          ? [
              {
                date: a.returnWindow.deadlineDate,
                category: a.category,
                currency: a.currency,
                cells: [
                  a.name,
                  'Return period',
                  a.returnWindow.sellerPolicyNote,
                  undefined,
                  a.returnWindow.deadlineDate,
                ],
              },
            ]
          : []),
      ]);
    case 'repairs':
      return repairs.map((r) => ({
        date: r.visitDate,
        category: find(r.applianceId)?.category,
        currency: r.currency,
        cells: [
          r.visitDate,
          find(r.applianceId)?.name,
          getRepairTitle(r),
          toWords(r.status),
          r.technicianName,
          r.currency,
          r.totalCost,
        ],
      }));
    case 'maintenance':
      return maintenance.map((m) => ({
        date: m.finishedDate ?? m.dueDate,
        category: find(m.applianceId)?.category,
        currency: m.currency,
        cells: [
          m.dueDate,
          m.finishedDate,
          m.applianceName,
          m.title,
          toWords(m.status),
          m.currency,
          isOpenTask(m) ? undefined : getMaintenanceCost(m),
        ],
      }));
  }
}

/** The chosen kind of record from each household, with the same filters as the spending report. */
export function buildRecordTable(
  kind: ExportKind,
  households: readonly { name: string; records: ExportSource }[],
  filters: SpendFilters,
): ReportTable {
  const isMany = households.length > 1;
  return {
    title: EXPORT_LABELS[kind],
    columns: [...(isMany ? [{ label: 'Household', weight: 1.2 }] : []), ...COLUMNS[kind]],
    rows: households.flatMap(({ name, records }) =>
      filterSpendEntries(getExportRows(kind, records), filters).map((row) => [
        ...(isMany ? [name] : []),
        ...row.cells,
      ]),
    ),
  };
}
