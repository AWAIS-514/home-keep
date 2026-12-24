import { describe, expect, it } from 'vitest';

import {
  buildCsv,
  describeApplicability,
  getDecoderChoices,
  getMaintenanceTemplates,
  formatShortDate,
  formatSpendTotals,
  getDaysRemaining,
  getElapsedPercent,
  getTodayIso,
  setRegionSettings,
  isoDateSchema,
  lookupErrorCodes,
  mockAppliances,
  mockErrorCodes,
  mockMaintenance,
  mockPurchases,
  mockRepairs,
  summarizeSpend,
} from '../src';

describe('lookupErrorCodes', () => {
  const codes = (query: Parameters<typeof lookupErrorCodes>[1]) => {
    const { mode, results } = lookupErrorCodes(mockErrorCodes, query);
    return [mode, ...results.map((r) => `${r.brand} ${r.code}`)];
  };

  it('never shows another brand when only a brand is given', () => {
    expect(codes({ brand: 'bosch' })).toEqual(['list', 'Bosch E24']);
  });
  it('asks for a search instead of picking a code', () => {
    expect(codes({})).toEqual(['prompt']);
    expect(codes({ category: 'All', search: '  ' })).toEqual(['prompt']);
  });
  it('matches brand and code typed together', () => {
    expect(codes({ search: 'Samsung 4C' })).toEqual(['detail', 'Samsung 4C']);
  });
  it('accepts the ways one code is written', () => {
    expect(codes({ brand: 'Bosch', code: 'e-24' })).toEqual(['detail', 'Bosch E24']);
    expect(codes({ search: 'bosch E:24' })).toEqual(['detail', 'Bosch E24']);
  });
  it('confirms a model only when it is the listed one', () => {
    const bosch = mockErrorCodes.find((e) => e.brand === 'Bosch')!;
    const confirmed = (model?: string, entry = bosch) =>
      describeApplicability(entry, model).isConfirmed;
    expect(confirmed('shpm88z75n')).toBe(true);
    expect(confirmed('SHPM88')).toBe(false);
    expect(confirmed('SHPM88Z75N', { ...bosch, applicability: 'brand_agnostic' })).toBe(false);
  });
  it('narrows brands and models step by step', () => {
    const choices = getDecoderChoices(mockErrorCodes, { category: 'Dishwasher' });
    expect([choices.brands, choices.models]).toEqual([['Bosch'], ['SHPM88Z75N']]);
  });
  it('reports unsupported codes', () => {
    expect(codes({ brand: 'bosch', code: 'zz9' })).toEqual(['none']);
    expect(codes({ search: 'bosch 4c' })).toEqual(['none']);
  });
});

describe('summarizeSpend', () => {
  it('keeps currencies apart', () => {
    const [washer, fridge] = mockAppliances;
    const totals = summarizeSpend(
      [
        { ...washer!, currency: 'PKR', purchasePrice: 90000 },
        { ...fridge!, currency: 'USD', purchasePrice: 100 },
      ],
      mockRepairs,
      mockMaintenance,
    );
    expect(totals.map((t) => [t.currency, t.total])).toEqual([
      ['PKR', 90000],
      ['USD', 245],
    ]);
    expect(formatSpendTotals(totals)).toMatch(/PKR.90,000 \+ \$245/);
  });
  it('counts unlinked purchases once and linked ones never twice', () => {
    const dishwasher = mockAppliances.filter((x) => x.id === 'app-3');
    const linked = mockPurchases[0]!;
    const kettle = { ...linked, id: 'p', price: 4500, currency: 'PKR', linkedApplianceIds: [] };
    const totals = summarizeSpend(dishwasher, [], [], [linked, kettle]);
    expect(totals.map((t) => [t.currency, t.purchases])).toEqual([
      ['PKR', 4500],
      ['USD', 1199],
    ]);
  });
  it('shows zero in the preferred currency when empty', () => {
    expect(formatSpendTotals([], 'EUR')).toBe('€0');
  });
});

describe('region settings', () => {
  it('uses the calendar day where the person lives', () => {
    const lateEvening = new Date('2026-12-24T20:30:00Z');
    expect(getDaysRemaining('2026-12-27', lateEvening)).toBe(3);
    setRegionSettings({ locale: 'en-GB', timeZone: 'Asia/Karachi' });
    expect(getTodayIso(lateEvening)).toBe('2026-12-25');
    expect(getDaysRemaining('2026-12-27', lateEvening)).toBe(2);
    expect(formatShortDate('2026-12-24')).toBe('24 Dec 2026');
    setRegionSettings(null);
  });
});

describe('small helpers', () => {
  it('escapes quotes and formulas in CSV', () => {
    expect(buildCsv([['55" TV', '=1+1', -5, undefined]])).toBe(`"55"" TV","'=1+1",-5,`);
  });
  it('measures elapsed time within limits', () => {
    const at = (day: string) => getElapsedPercent('2026-01-01', '2026-01-11', new Date(day));
    expect([at('2025-01-01'), at('2026-01-06'), at('2027-01-01')]).toEqual([0, 50, 100]);
  });
  it('rejects impossible dates', () => {
    expect(isoDateSchema.safeParse('2026-02-30').success).toBe(false);
    expect(isoDateSchema.safeParse('2028-02-29').success).toBe(true);
  });
});

describe('getMaintenanceTemplates', () => {
  const titles = (name: string, category = 'Kitchen') =>
    getMaintenanceTemplates({ name, category }).map((t) => t.title);
  it('recognises the kind of appliance from its name or category', () => {
    expect(titles('Bosch Dishwasher')).toContain('Clean the removable filter');
    expect(titles('Bosch Dishwasher')).not.toContain('Clean the detergent drawer and door seal');
    expect(titles('EcoBubble', 'Washing Machine')).toContain('Run an empty cleaning cycle');
    expect(titles('Something else')).toEqual(['Look for visible damage on the cord and plug']);
  });
});
