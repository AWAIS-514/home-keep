import { vi } from 'vitest';

import type { FileStore, StoredFile } from '../src';

type Shared = typeof import('../src');

/** What the browser keeps between refreshes. */
export interface Device {
  saved: Map<string, string>;
  files: Map<string, StoredFile>;
}

export const createDevice = (): Device => ({ saved: new Map(), files: new Map() });

/** Fresh modules stand for a page refresh: only what was saved survives. */
export async function openApp({ saved, files }: Device) {
  const fileStore: FileStore = {
    put: async (owner, id, file) => void files.set(`${owner}/${id}`, file),
    get: async (owner, id) => files.get(`${owner}/${id}`) ?? null,
    remove: async (owner, id) => void files.delete(`${owner}/${id}`),
    clear: async (owner) =>
      [...files.keys()].filter((k) => k.startsWith(`${owner}/`)).forEach((k) => files.delete(k)),
  };
  vi.resetModules();
  const shared: Shared = await import('../src');
  const services = shared.createMockServices(
    {
      getItem: (key) => saved.get(key) ?? null,
      setItem: (key, value) => void saved.set(key, value),
      removeItem: (key) => void saved.delete(key),
    },
    {
      create: async (password) => ({
        salt: 's',
        hash: `hashed:${password.length}:${password.at(-1)}`,
      }),
      verify: async (password, c) => c.hash === `hashed:${password.length}:${password.at(-1)}`,
    },
    fileStore,
  );
  await services.auth.restoreSession();
  return {
    services,
    data: () => shared.useHomeKeepDataStore.getState(),
    auth: () => shared.useAuthStore.getState(),
    app: () => shared.useAppStateStore.getState(),
  };
}

export const toBytes = (text: string): ArrayBuffer =>
  Uint8Array.from(text, (char) => char.charCodeAt(0)).buffer as ArrayBuffer;
