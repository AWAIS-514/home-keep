import { type ErrorCodeResult, mockErrorCodes } from '@homekeep/shared';

import { getPageMeta } from '../src/pageMeta';
import { buildDecoderBrandPath, buildDecoderPath } from '../src/routes.config';

const SITE_ORIGIN = 'https://homekeep.app';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// "<" is escaped so that text inside the data can never close the script element.
const toJsonLdTag = (data: object): string =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

export function getPageStatus(
  pathname: string,
  entries: readonly ErrorCodeResult[] = mockErrorCodes,
): 200 | 404 {
  return getPageMeta(pathname, entries).status;
}

export function buildSeoHeadTags(
  pathname: string,
  origin: string = SITE_ORIGIN,
  entries: readonly ErrorCodeResult[] = mockErrorCodes,
): string {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const meta = getPageMeta(clean, entries, origin);
  const title = escapeHtml(meta.title);
  const description = escapeHtml(meta.description);
  const canonicalUrl = escapeHtml(`${origin}${clean}`);

  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    meta.isIndexable ? '' : '<meta name="robots" content="noindex" />',
    `<link rel="canonical" href="${canonicalUrl}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${canonicalUrl}" />`,
    `<meta property="og:type" content="website" />`,
    ...meta.jsonLd.map(toJsonLdTag),
  ]
    .filter(Boolean)
    .join('\n    ');
}

export function buildSitemapXml(
  origin: string = SITE_ORIGIN,
  entries: readonly ErrorCodeResult[] = mockErrorCodes,
): string {
  const verified = entries.filter((e) => !e.isSample);
  const paths = new Set([
    '/',
    '/decoder',
    ...verified.map((e) => buildDecoderBrandPath(e.brand)),
    ...verified.map((e) => buildDecoderPath(e.brand, e.code)),
  ]);
  const urls = [...paths]
    .map((path) => `  <url><loc>${escapeHtml(origin + path)}</loc></url>`)
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
}
