import { MMKV } from 'react-native-mmkv';

import type { SessionStorageAdapter } from '@homekeep/shared';

const mmkv = new MMKV({ id: 'homekeep.session' });

export const mmkvSessionStorage: SessionStorageAdapter = {
  getItem: (key) => mmkv.getString(key) ?? null,
  setItem: (key, value) => {
    mmkv.set(key, value);
  },
  removeItem: (key) => {
    mmkv.delete(key);
  },
};
