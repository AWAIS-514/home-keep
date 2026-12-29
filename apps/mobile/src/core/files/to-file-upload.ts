import type { FileUpload } from '@homekeep/shared';

const decodeBase64 = (base64: string): ArrayBuffer => {
  const atobFn = (globalThis as { atob?: (value: string) => string }).atob;
  if (!atobFn) throw new Error('Base64 decoding is not available.');
  const binary = atobFn(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
};

/** Reads a local image or receipt into the bytes the services expect. */
export async function toFileUpload(
  name: string,
  uri: string,
  base64?: string,
): Promise<FileUpload> {
  if (base64) return { name, content: decodeBase64(base64) };
  const response = await fetch(uri);
  return { name, content: await response.arrayBuffer() };
}
