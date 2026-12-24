import * as Keychain from 'react-native-keychain';

import type { AuthTokens } from '@homekeep/shared';

const KEYCHAIN_SERVICE = 'com.homekeep.auth.tokens';

export async function saveAuthTokens(tokens: AuthTokens): Promise<void> {
  await Keychain.setGenericPassword('homekeep-session', JSON.stringify(tokens), {
    service: KEYCHAIN_SERVICE,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function loadAuthTokens(): Promise<AuthTokens | null> {
  const result = await Keychain.getGenericPassword({ service: KEYCHAIN_SERVICE });
  if (!result) {
    return null;
  }
  try {
    return JSON.parse(result.password) as AuthTokens;
  } catch {
    return null;
  }
}

export async function clearAuthTokens(): Promise<void> {
  await Keychain.resetGenericPassword({ service: KEYCHAIN_SERVICE });
}
