import { type PasswordHasher, ServiceError } from '@homekeep/shared';

const ITERATIONS = 100_000;

const toHex = (bytes: Uint8Array): string =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

async function deriveHash(password: string, salt: string): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new ServiceError(
      'invalid_input',
      'Accounts need a secure page. Open the site on localhost or HTTPS.',
    );
  }
  const encoder = new TextEncoder();
  const key = await subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: ITERATIONS },
    key,
    256,
  );
  return toHex(new Uint8Array(bits));
}

// Demo accounts live in this browser only, but passwords are still never stored as plain text.
export const passwordHasher: PasswordHasher = {
  create: async (password) => {
    const salt = toHex(globalThis.crypto.getRandomValues(new Uint8Array(16)));
    return { salt, hash: await deriveHash(password, salt) };
  },
  verify: async (password, credential) =>
    (await deriveHash(password, credential.salt)) === credential.hash,
};
