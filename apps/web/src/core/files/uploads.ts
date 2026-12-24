import { type FileUpload, ServiceError, validateReceiptUpload } from '@homekeep/shared';

/** Refuses oversized files before reading them into memory. */
export async function toFileUpload(file: File): Promise<FileUpload> {
  const check = validateReceiptUpload(file.name, file.size);
  if (!check.valid) throw new ServiceError('invalid_input', check.error ?? 'Unsupported file.');
  return { name: file.name, content: await file.arrayBuffer() };
}
