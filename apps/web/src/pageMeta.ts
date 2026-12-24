// Titles and search-engine details, shared by the browser app and the server. Keep React out.
import { type ErrorCodeResult, isSameCode, isSameText } from '@homekeep/shared';

import {
  buildDecoderBrandPath,
  buildDecoderPath,
  type ParsedWebRoute,
  parseWebRoute,
  type WebSection,
} from './routes.config';

export interface PageMeta {
  title: string;
  description: string;
  isIndexable: boolean;
  status: 200 | 404;
  /** Structured data for search engines. */
  jsonLd: object[];
}

const SITE_NAME = 'HomeKeep';
const DEFAULT_DESCRIPTION =
  'Manage household receipts, warranties, return windows, maintenance schedules, and appliance error codes in one central place.';

const SECTION_TITLES: Readonly<Record<WebSection, string>> = {
  home: 'Household Purchases, Warranties & Appliance Decoder',
  auth: 'Sign In',
  appliances: 'Appliances',
  'appliance-detail': 'Appliance',
  'appliance-form': 'Appliance Details',
  decoder: 'Appliance Error Code Decoder',
  purchases: 'Purchases & Receipts',
  'purchase-detail': 'Purchase',
  'purchase-form': 'Purchase Details',
  warranties: 'Warranties & Returns',
  notifications: 'Notifications',
  search: 'Search',
  repairs: 'Repairs & Issues',
  'repair-detail': 'Repair',
  'repair-form': 'Repair Details',
  care: 'Care & Maintenance',
  documents: 'Documents & Manuals',
  reports: 'Reports',
  household: 'Household',
  join: 'Join a Household',
  settings: 'Settings',
  'not-found': 'Page Not Found',
};

const toTitle = (text: string): string => `${text} — ${SITE_NAME}`;

export function findDecoderEntries(
  entries: readonly ErrorCodeResult[],
  { brand, code }: Pick<ParsedWebRoute, 'brand' | 'code'>,
): ErrorCodeResult[] {
  return entries.filter(
    (e) => isSameText(e.brand, brand ?? '') && (!code || isSameCode(e.code, code)),
  );
}

function getDecoderMeta(
  route: ParsedWebRoute,
  entries: readonly ErrorCodeResult[],
  origin: string,
): PageMeta {
  if (!route.brand) {
    return {
      title: toTitle(SECTION_TITLES.decoder),
      description:
        'Find an appliance error code by category, brand and model. See safe checks and when to call a technician. No account needed.',
      isIndexable: true,
      status: 200,
      jsonLd: [],
    };
  }

  const matches = findDecoderEntries(entries, route);
  const [first] = matches;
  if (!first) {
    return {
      title: toTitle('Error Code Not Found'),
      description: DEFAULT_DESCRIPTION,
      isIndexable: false,
      status: 404,
      jsonLd: [],
    };
  }

  // Samples are not verified, so they must not be offered to people through a search engine.
  const verified = matches.filter((e) => !e.isSample);
  const crumbs: [string, string][] = [
    ['Error Decoder', '/decoder'],
    [first.brand, buildDecoderBrandPath(first.brand)],
  ];
  if (route.code) crumbs.push([first.code, buildDecoderPath(first.brand, first.code)]);
  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map(([name, path], index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: `${origin}${path}`,
    })),
  };
  const questions = verified.map((e) => ({
    '@type': 'Question',
    name: `What does ${e.brand} ${e.code} mean on a ${e.category.toLowerCase()}?`,
    acceptedAnswer: { '@type': 'Answer', text: `${e.title}. ${e.explanation}` },
  }));

  return {
    title: toTitle(
      route.code
        ? `${first.brand} ${first.code} Error Code: ${first.title}`
        : `${first.brand} Error Codes`,
    ),
    description: route.code
      ? `What ${first.brand} ${first.code} means, possible causes, safe checks to try first and when to call a technician.`
      : `${first.brand} appliance error codes with safe checks and guidance on when to call a technician.`,
    isIndexable: verified.length > 0,
    status: 200,
    jsonLd:
      route.code && questions.length
        ? [
            breadcrumbs,
            { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: questions },
          ]
        : [breadcrumbs],
  };
}

export function getPageMeta(
  pathname: string,
  entries: readonly ErrorCodeResult[],
  origin: string = '',
): PageMeta {
  const route = parseWebRoute(pathname);
  if (route.section === 'decoder') return getDecoderMeta(route, entries, origin);
  return {
    title: toTitle(SECTION_TITLES[route.section]),
    description: DEFAULT_DESCRIPTION,
    isIndexable: route.section === 'home',
    status: route.section === 'not-found' ? 404 : 200,
    jsonLd: [],
  };
}
