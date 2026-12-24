import { describe, expect, it } from 'vitest';

import { mockErrorCodes } from '@homekeep/shared';

import { buildSeoHeadTags, buildSitemapXml, getPageStatus } from '../server/seoMeta';
import { render } from '../src/entry-server';
import {
  buildDecoderPath,
  getSafeNextPath,
  parseWebRoute,
  PRIVATE_PATHS,
  resolveRouteAccess,
} from '../src/routes.config';

describe('routes', () => {
  it('sends unknown addresses to not-found', () => {
    for (const path of [
      '/nonsense',
      '/decoder-x',
      '/appliances/a/b',
      '/constructor',
      '/%E0%A4%A',
    ]) {
      expect(parseWebRoute(path).section, path).toBe('not-found');
      expect(getPageStatus(path), path).toBe(404);
    }
  });
  it('round-trips brands and codes with special characters', () => {
    const path = buildDecoderPath('GE Appliances', 'E1/2');
    expect(parseWebRoute(path)).toEqual({
      section: 'decoder',
      brand: 'ge appliances',
      code: 'e1/2',
    });
  });
  it('guards every private page', () => {
    for (const path of [...PRIVATE_PATHS, '/appliances/app-1']) {
      const { section } = parseWebRoute(path);
      const ready = { emailVerified: true, onboarded: true };
      const access = (isBootstrapped: boolean, user: typeof ready | null) =>
        resolveRouteAccess(section, { isBootstrapped, user });
      expect([access(false, null), access(true, null), access(true, ready)], path).toEqual([
        'loading',
        'sign-in',
        'allow',
      ]);
    }
  });
});

describe('new accounts', () => {
  const access = (path: string, emailVerified: boolean, onboarded: boolean) =>
    resolveRouteAccess(parseWebRoute(path).section, {
      isBootstrapped: true,
      user: { emailVerified, onboarded },
    });
  it('finish setup before household pages but can still use the decoder', () => {
    expect(access('/', false, false)).toBe('verify-email');
    expect(access('/reports', true, false)).toBe('onboarding');
    expect(access('/decoder', false, false)).toBe('allow');
    expect(access('/auth', false, false)).toBe('go-home');
  });
});

describe('server output', () => {
  it('never contains household records', () => {
    for (const path of ['/', ...PRIVATE_PATHS, '/appliances/app-1']) {
      expect(render(path).html, path).not.toMatch(/Umair|SN-8841|EcoBubble/);
    }
  });
  it('keeps private and missing pages out of search', () => {
    expect(buildSeoHeadTags('/settings')).toContain('noindex');
    expect(buildSeoHeadTags('/decoder/bosch/zz9')).toContain('noindex');
  });
  it('offers only verified codes to search engines', () => {
    const page = '/decoder/bosch/e24';
    expect(buildSeoHeadTags(page)).toContain('noindex');
    expect(buildSitemapXml()).not.toContain(page);

    const verified = mockErrorCodes.map((e) => ({
      ...e,
      isSample: false,
      explanation: '</script><script>alert(1)</script>',
    }));
    const tags = buildSeoHeadTags(page, 'https://x.test', verified);
    expect(tags).not.toContain('noindex');
    expect(tags).toContain('BreadcrumbList');
    expect(tags).not.toContain('<script>alert');
    expect(buildSitemapXml('https://x.test', verified)).toContain(page);
  });
  it('shows a sample warning, causes and checks on a code page without an account', () => {
    const { html } = render('/decoder/bosch/e24?model=OTHER-1');
    for (const part of ['Sample content', 'Possible causes', 'Medium severity']) {
      expect(html).toContain(part);
    }
    expect(html).toContain('not confirmed for your model');
  });
  it('returns only to pages of this site after signing in', () => {
    expect(getSafeNextPath('/decoder/bosch/e24?model=A')).toBe('/decoder/bosch/e24?model=A');
    for (const bad of [null, '//evil.test', '/\\evil.test', 'https://evil.test', '/auth', '/zz']) {
      expect(getSafeNextPath(bad), String(bad)).toBe('/');
    }
  });
  it('returns 404 for unsupported codes only', () => {
    expect(getPageStatus('/decoder/bosch/zz9')).toBe(404);
    expect(getPageStatus('/decoder/nobrand')).toBe(404);
    expect(getPageStatus('/decoder/bosch')).toBe(200);
  });
  it('shows no Samsung result on the Bosch page', () => {
    const { html } = render('/decoder/bosch');
    expect(html).toContain('Drainage Fault');
    expect(html).not.toContain('Water Supply Error');
  });
});
