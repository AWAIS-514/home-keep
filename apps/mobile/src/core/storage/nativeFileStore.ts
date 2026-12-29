import type { FileStore, StoredFile } from '@homekeep/shared';

const files = new Map<string, StoredFile>();

const toKey = (ownerId: string, fileId: string): string => `${ownerId}/${fileId}`;

/** In-memory upload store for the mock API (session data persists via MMKV). */
export const nativeFileStore: FileStore = {
  put: async (ownerId, fileId, file) => {
    files.set(toKey(ownerId, fileId), file);
  },
  get: async (ownerId, fileId) => files.get(toKey(ownerId, fileId)) ?? null,
  remove: async (ownerId, fileId) => {
    files.delete(toKey(ownerId, fileId));
  },
  clear: async (ownerId) => {
    for (const key of files.keys()) {
      if (key.startsWith(`${ownerId}/`)) files.delete(key);
    }
  },
};
