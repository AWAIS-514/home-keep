export const UPLOAD_ACCEPT = '.pdf,.jpg,.jpeg,.png';
export const IMAGE_ACCEPT = '.jpg,.jpeg,.png';

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export type UploadMimeType = 'application/pdf' | 'image/jpeg' | 'image/png';

const TYPE_BY_EXTENSION: Readonly<Record<string, UploadMimeType>> = {
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
};

// First bytes every file of that type starts with.
const SIGNATURES: readonly [UploadMimeType, readonly number[]][] = [
  ['application/pdf', [0x25, 0x50, 0x44, 0x46, 0x2d]],
  ['image/jpeg', [0xff, 0xd8, 0xff]],
  ['image/png', [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]],
];

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

const getTypeByName = (fileName: string): UploadMimeType | undefined => {
  const extension = /\.([a-z]+)$/.exec(fileName.trim().toLowerCase())?.[1] ?? '';
  return Object.hasOwn(TYPE_BY_EXTENSION, extension) ? TYPE_BY_EXTENSION[extension] : undefined;
};

export function validateReceiptUpload(fileName: string, sizeBytes?: number): FileValidationResult {
  if (!getTypeByName(fileName)) {
    return { valid: false, error: 'Unsupported file format. Please upload PDF, JPG, or PNG.' };
  }
  if (typeof sizeBytes === 'number' && sizeBytes > MAX_UPLOAD_BYTES) {
    return { valid: false, error: 'File exceeds the 10 MB upload limit.' };
  }
  return { valid: true };
}

/** Checks the name, the size and the real content, so a renamed file is refused. */
export function checkUpload(
  fileName: string,
  content: ArrayBuffer,
): { mimeType: UploadMimeType } | { error: string } {
  if (content.byteLength === 0) return { error: 'This file is empty.' };
  const basic = validateReceiptUpload(fileName, content.byteLength);
  if (!basic.valid) return { error: basic.error ?? 'Unsupported file.' };
  const bytes = new Uint8Array(content);
  const detected = SIGNATURES.find(([, start]) => start.every((byte, i) => bytes[i] === byte))?.[0];
  if (!detected || detected !== getTypeByName(fileName)) {
    return { error: 'The file content does not match its type. Choose a real PDF, JPG or PNG.' };
  }
  return { mimeType: detected };
}

export function formatFileSize(sizeBytes: number): string {
  if (sizeBytes < 1024 * 1024) return `${Math.max(1, Math.round(sizeBytes / 1024))} KB`;
  return `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`;
}
