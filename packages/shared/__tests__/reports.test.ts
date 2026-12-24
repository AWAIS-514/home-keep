import { describe, expect, it } from 'vitest';

import {
  buildCsv,
  buildPdf,
  buildRecordTable,
  buildSpendReport,
  canWritePdf,
  filterSpendEntries,
  getSpendEntries,
  mockAppliances,
  type Purchase,
  type Repair,
  toCsvRows,
  totalSpend,
  totalSpendByItem,
} from '../src';

const washer = {
  ...mockAppliances[0]!,
  name: 'Washer',
  category: 'Washer',
  purchasePrice: undefined,
};
const purchase: Purchase = {
  id: 'p1',
  householdId: 'hh-1',
  productName: 'Washer',
  brand: 'LG',
  seller: 'Shop',
  purchaseDate: '2026-03-10',
  price: 510,
  extraCharges: 10,
  currency: 'USD',
  items: [
    { id: 'i', name: 'Washer', brand: 'LG', quantity: 1, unitPrice: 500, applianceId: washer.id },
  ],
  linkedApplianceIds: [washer.id],
  archived: false,
};
const repair = {
  id: 'r1',
  applianceId: washer.id,
  status: 'repaired',
  visitDate: '2026-06-01',
  symptoms: 'Leak',
  totalCost: 7000,
  currency: 'PKR',
} as unknown as Repair;

const records = { appliances: [washer], purchases: [purchase], repairs: [repair], maintenance: [] };
const entries = getSpendEntries(records);

describe('spending filters', () => {
  it('lists every amount once and keeps currencies apart', () => {
    expect(entries.map((e) => [e.date, e.kind, e.amount])).toEqual([
      ['2026-06-01', 'repairs', 7000],
      ['2026-03-10', 'purchases', 500],
      ['2026-03-10', 'purchases', 10],
    ]);
    expect(totalSpend(entries).map((t) => [t.currency, t.total])).toEqual([
      ['PKR', 7000],
      ['USD', 510],
    ]);
    expect(totalSpendByItem(entries).map((t) => [t.item, t.currency, t.total])).toEqual([
      ['Washer', 'PKR', 7000],
      ['Washer', 'USD', 500],
      ['Other items and charges: Washer', 'USD', 10],
    ]);
  });

  it('counts both ends of a period and leaves out amounts without a date', () => {
    const on = (from: string, to: string) => filterSpendEntries(entries, { from, to }).length;
    expect(on('2026-03-10', '2026-03-10')).toBe(2);
    expect(on('2026-03-11', '2026-06-01')).toBe(1);
    expect(on('2026-06-02', '')).toBe(0);
    const undated = getSpendEntries({
      ...records,
      purchases: [],
      repairs: [],
      appliances: [{ ...washer, purchasePrice: 5, purchaseDate: undefined }],
    });
    expect(filterSpendEntries(undated, {})).toHaveLength(1);
    expect(filterSpendEntries(undated, { from: '2020-01-01' })).toHaveLength(0);
  });

  it('filters by category and currency', () => {
    expect(filterSpendEntries(entries, { category: 'Washer' })).toHaveLength(2);
    expect(filterSpendEntries(entries, { category: 'Washer', currency: 'USD' })).toHaveLength(1);
  });
});

describe('exports', () => {
  const read = (bytes: Uint8Array) => String.fromCharCode(...bytes);

  it('writes plain values to a spreadsheet', () => {
    const csv = buildCsv(
      toCsvRows(buildRecordTable('repairs', [{ name: 'Home', records }], { currency: 'PKR' })),
    );
    expect(csv.split('\n')[1]).toContain('"2026-06-01","Washer"');
    expect(csv.split('\n')[1]).toMatch(/"PKR",7000$/);
    const both = [
      { name: 'Home', records },
      { name: 'Office', records },
    ];
    expect(buildRecordTable('purchases', both, {}).rows.map((r) => r[0])).toEqual([
      'Home',
      'Office',
    ]);
  });

  it('writes a valid PDF with totals, the note and page numbers', () => {
    const many = Array.from({ length: 90 }, (_, i) => ({
      ...entries[0]!,
      id: `${i}`,
      item: `Café (${i})`,
    }));
    const text = read(buildPdf(buildSpendReport(many, ['Household: Home'])));
    expect(text.startsWith('%PDF-1.4')).toBe(true);
    expect(text).toContain('Based only on information entered by users');
    expect(text).toContain('Caf\\351');
    expect(text).toContain('\\(89\\)');
    const pages = Number(/\/Count (\d+)/.exec(text)?.[1]);
    expect(pages).toBeGreaterThan(2);
    expect(text).toContain(`Page ${pages} of ${pages}`);
    // Every entry of the file's index points at its object.
    const start = Number(/startxref\n(\d+)/.exec(text)?.[1]);
    const offsets = [...text.slice(start).matchAll(/(\d{10}) 00000 n/g)].map((m) => Number(m[1]));
    offsets.forEach((offset, i) =>
      expect(text.slice(offset)).toMatch(new RegExp(`^${i + 1} 0 obj`)),
    );
  });

  it('says when the PDF fonts cannot show a name', () => {
    const report = (item: string) => buildSpendReport([{ ...entries[0]!, item }], []);
    expect(canWritePdf(report('Müller’s oven – €'))).toBe(true);
    expect(canWritePdf(report('واشنگ مشین'))).toBe(false);
  });
});
