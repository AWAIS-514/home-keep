import type { ApplicabilityLevel, ErrorCodeResult } from '../api/schemas';

export interface ErrorCodeQuery {
  search?: string;
  category?: string;
  brand?: string;
  code?: string;
}

export interface ErrorCodeLookup {
  // prompt: nothing asked yet; detail: show results in full; list: let the visitor choose.
  mode: 'prompt' | 'detail' | 'list' | 'none';
  results: ErrorCodeResult[];
}

export const isSameText = (a: string, b: string): boolean =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

// Displays and manuals write one code in several ways: E24, E-24, E:24.
const normalizeCode = (code: string): string => code.toUpperCase().replace(/[\s:._-]/g, '');

export const isSameCode = (a: string, b: string): boolean => normalizeCode(a) === normalizeCode(b);

export function lookupErrorCodes(
  entries: readonly ErrorCodeResult[],
  query: ErrorCodeQuery,
): ErrorCodeLookup {
  const terms = (query.search ?? '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  const category = query.category && query.category !== 'All' ? query.category : undefined;
  const brand = terms.length ? undefined : query.brand;
  const code = terms.length ? undefined : query.code;

  if (!terms.length && !category && !brand && !code) {
    return { mode: 'prompt', results: [] };
  }

  const results = entries.filter((entry) => {
    if (category && !isSameText(entry.category, category)) return false;
    if (brand && !isSameText(entry.brand, brand)) return false;
    if (code && !isSameCode(entry.code, code)) return false;
    const haystack = [entry.brand, entry.model ?? '', entry.code, entry.title, entry.category]
      .join(' ')
      .toLowerCase();
    return terms.every((term) => haystack.includes(term) || isSameCode(term, entry.code));
  });

  if (results.length === 0) return { mode: 'none', results };
  const isExactRequest = Boolean(brand && code);
  const isSingleSearchHit = terms.length > 0 && results.length === 1;
  return { mode: isExactRequest || isSingleSearchHit ? 'detail' : 'list', results };
}

const unique = (values: readonly (string | undefined)[]): string[] =>
  [...new Set(values.filter((value): value is string => Boolean(value)))].sort();

/** Choices for the guided search; each answer narrows the next one. */
export function getDecoderChoices(
  entries: readonly ErrorCodeResult[],
  chosen: { category?: string; brand?: string },
): { categories: string[]; brands: string[]; models: string[] } {
  const inCategory = entries.filter(
    (e) => !chosen.category || isSameText(e.category, chosen.category),
  );
  const inBrand = inCategory.filter((e) => !chosen.brand || isSameText(e.brand, chosen.brand));
  return {
    categories: unique(entries.map((e) => e.category)),
    brands: unique(inCategory.map((e) => e.brand)),
    models: unique(inBrand.map((e) => e.model)),
  };
}

const APPLICABILITY_LABELS: Record<ApplicabilityLevel, string> = {
  exact_model: 'Listed for This Model',
  model_family: 'Model Family',
  brand_agnostic: 'Model Not Confirmed',
};

export function getApplicabilityLabel(level: ApplicabilityLevel): string {
  return APPLICABILITY_LABELS[level];
}

/** Brand (and optional code) match used by public decoder pages and SEO meta. */
export function findDecoderEntries(
  entries: readonly ErrorCodeResult[],
  { brand, code }: { brand?: string; code?: string },
): ErrorCodeResult[] {
  return entries.filter(
    (e) => isSameText(e.brand, brand ?? '') && (!code || isSameCode(e.code, code)),
  );
}

/** Says how far an entry applies to the visitor's own model, without ever assuming a match. */
export function describeApplicability(
  entry: ErrorCodeResult,
  visitorModel?: string,
): { label: string; isConfirmed: boolean } {
  if (!entry.model || entry.applicability === 'brand_agnostic') {
    return { label: 'Not confirmed for a specific model', isConfirmed: false };
  }
  const scope = entry.applicability === 'model_family' ? `${entry.model} family` : entry.model;
  if (!visitorModel?.trim()) return { label: `Listed for ${scope}`, isConfirmed: true };
  return isSameText(entry.model, visitorModel)
    ? { label: `Listed for your model, ${entry.model}`, isConfirmed: true }
    : { label: `Listed for ${scope}, not confirmed for your model`, isConfirmed: false };
}
