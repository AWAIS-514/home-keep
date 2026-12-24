import type { FileStore, StoredFile } from '@homekeep/shared';

const DATABASE = 'homekeep.v1.files';
const TABLE = 'files';

let connection: Promise<IDBDatabase> | null = null;

function connect(): Promise<IDBDatabase> {
  connection ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = window.indexedDB.open(DATABASE, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(TABLE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  }).catch((error: unknown) => {
    // Allows another try later instead of remembering the failure.
    connection = null;
    throw error;
  });
  return connection;
}

async function runInStore<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const database = await connect();
  return new Promise<T>((resolve, reject) => {
    const transaction = database.transaction(TABLE, mode);
    const request = action(transaction.objectStore(TABLE));
    // Waits for the whole transaction: a full disk can fail after the request succeeds.
    transaction.oncomplete = () => resolve(request.result);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

const toKey = (ownerId: string, fileId: string): string => `${ownerId}/${fileId}`;

/** Keeps uploads in IndexedDB, because localStorage is too small for files. */
export const browserFileStore: FileStore = {
  put: async (ownerId, fileId, file) => {
    await runInStore('readwrite', (store) => store.put(file, toKey(ownerId, fileId)));
  },
  get: async (ownerId, fileId) => {
    const file = await runInStore<StoredFile | undefined>('readonly', (store) =>
      store.get(toKey(ownerId, fileId)),
    );
    return file ?? null;
  },
  remove: async (ownerId, fileId) => {
    await runInStore('readwrite', (store) => store.delete(toKey(ownerId, fileId)));
  },
  clear: async (ownerId) => {
    // "0" is the character right after "/", so this covers exactly this owner's keys.
    const range = IDBKeyRange.bound(`${ownerId}/`, `${ownerId}0`, false, true);
    await runInStore('readwrite', (store) => store.delete(range));
  },
};
