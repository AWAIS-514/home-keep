import { type PasswordHasher, ServiceError } from '@homekeep/shared';

const ITERATIONS = 100_000;

const toHex = (bytes: Uint8Array): string =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

const encodeUtf8 = (text: string): Uint8Array =>
  Uint8Array.from(text, (char) => char.charCodeAt(0));

interface WebCrypto {
  getRandomValues: (array: Uint8Array) => Uint8Array;
  subtle: {
    importKey: (...args: unknown[]) => Promise<unknown>;
    deriveBits: (...args: unknown[]) => Promise<ArrayBuffer>;
  };
}

function getCrypto(): WebCrypto {
  const crypto = (globalThis as typeof globalThis & { crypto?: WebCrypto }).crypto;
  if (!crypto?.subtle || !crypto.getRandomValues) {
    throw new ServiceError(
      'invalid_input',
      'Secure sign-in requires a build with Web Crypto support.',
    );
  }
  return crypto;
}

async function deriveHash(password: string, salt: string): Promise<string> {
  const crypto = getCrypto();
  const key = await crypto.subtle.importKey('raw', encodeUtf8(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: encodeUtf8(salt), iterations: ITERATIONS },
    key,
    256,
  );
  return toHex(new Uint8Array(bits));
}

export const passwordHasher: PasswordHasher = {
  create: async (password) => {
    const crypto = getCrypto();
    const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
    return { salt, hash: await deriveHash(password, salt) };
  },
  verify: async (password, credential) =>
    (await deriveHash(password, credential.salt)) === credential.hash,
};
