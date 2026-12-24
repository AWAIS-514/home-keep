// Pure route rules, shared by the browser app and the server. Keep React out of this file.
export type WebSection =
  | 'auth'
  | 'home'
  | 'appliances'
  | 'appliance-detail'
  | 'appliance-form'
  | 'decoder'
  | 'purchases'
  | 'purchase-detail'
  | 'purchase-form'
  | 'warranties'
  | 'notifications'
  | 'search'
  | 'repairs'
  | 'repair-detail'
  | 'repair-form'
  | 'care'
  | 'documents'
  | 'reports'
  | 'household'
  | 'join'
  | 'settings'
  | 'not-found';

export const SETTINGS_TABS = ['profile', 'notifications', 'security', 'data', 'content'] as const;
export type SettingsTab = (typeof SETTINGS_TABS)[number];

export interface ParsedWebRoute {
  section: WebSection;
  param?: string;
  brand?: string;
  code?: string;
  settingsTab?: SettingsTab;
}

export const PRIVATE_PATHS = [
  '/appliances',
  '/purchases',
  '/receipts',
  '/warranties',
  '/notifications',
  '/search',
  '/repairs',
  '/care',
  '/documents',
  '/reports',
  '/household',
  '/join',
  '/settings',
] as const;

const EXACT_ROUTES: Record<string, WebSection> = {
  '/': 'home',
  '/auth': 'auth',
  '/appliances': 'appliances',
  '/appliances/new': 'appliance-form',
  '/purchases': 'purchases',
  '/purchases/new': 'purchase-form',
  // Old address, still used by saved links; the server redirects it.
  '/receipts': 'purchases',
  '/warranties': 'warranties',
  '/notifications': 'notifications',
  '/search': 'search',
  '/repairs': 'repairs',
  '/repairs/new': 'repair-form',
  '/care': 'care',
  '/documents': 'documents',
  '/reports': 'reports',
  '/household': 'household',
  // A link without its code: the household page has a field for it.
  '/join': 'household',
};

const PUBLIC_SECTIONS: readonly WebSection[] = ['home', 'auth', 'decoder', 'not-found'];

export function parseWebRoute(pathname: string): ParsedWebRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (Object.hasOwn(EXACT_ROUTES, clean)) {
    return { section: EXACT_ROUTES[clean] ?? 'not-found' };
  }

  let parts: string[];
  try {
    parts = clean.split('/').slice(1).map(decodeURIComponent);
  } catch {
    return { section: 'not-found' };
  }

  const [root, first, second] = parts;
  if (root === 'decoder' && parts.length <= 3) {
    return { section: 'decoder', brand: first, code: second };
  }
  if (root === 'appliances' && first) {
    if (parts.length === 2) return { section: 'appliance-detail', param: first };
    if (parts.length === 3 && second === 'edit') return { section: 'appliance-form', param: first };
  }
  if (root === 'purchases' && first) {
    if (parts.length === 2) return { section: 'purchase-detail', param: first };
    if (parts.length === 3 && second === 'edit') return { section: 'purchase-form', param: first };
  }
  if (root === 'repairs' && first) {
    if (parts.length === 2) return { section: 'repair-detail', param: first };
    if (parts.length === 3 && second === 'edit') return { section: 'repair-form', param: first };
  }
  if (root === 'join' && first && parts.length === 2) return { section: 'join', param: first };
  if (root === 'settings' && parts.length <= 2) {
    const settingsTab = first ? SETTINGS_TABS.find((tab) => tab === first) : 'profile';
    if (settingsTab) return { section: 'settings', settingsTab };
  }
  return { section: 'not-found' };
}

export function isPrivateSection(section: WebSection): boolean {
  return !PUBLIC_SECTIONS.includes(section);
}

export function buildDecoderPath(brand: string, code: string): string {
  return `/decoder/${encodeURIComponent(brand.toLowerCase())}/${encodeURIComponent(code.toLowerCase())}`;
}

export type RouteAccess =
  'allow' | 'loading' | 'sign-in' | 'go-home' | 'verify-email' | 'onboarding';

export function resolveRouteAccess(
  section: WebSection,
  session: {
    isBootstrapped: boolean;
    user: { emailVerified: boolean; onboarded: boolean } | null;
  },
): RouteAccess {
  const { isBootstrapped, user } = session;
  const isPrivate = isPrivateSection(section);
  if (isPrivate && !isBootstrapped) return 'loading';
  if (isPrivate && !user) return 'sign-in';
  if (section === 'auth' && user) return 'go-home';
  // New accounts finish setup before any household page; public pages stay open.
  if (user && (isPrivate || section === 'home')) {
    if (!user.emailVerified) return 'verify-email';
    if (!user.onboarded) return 'onboarding';
  }
  return 'allow';
}

export function buildDecoderBrandPath(brand: string): string {
  return `/decoder/${encodeURIComponent(brand.toLowerCase())}`;
}

/** Where to go after signing in. Only pages of this site are accepted. */
export function getSafeNextPath(next: string | null): string {
  if (!next || !/^\/(?![/\\])/.test(next)) return '/';
  const [path = '/'] = next.split('?');
  const { section } = parseWebRoute(path);
  return section === 'auth' || section === 'not-found' ? '/' : next;
}
