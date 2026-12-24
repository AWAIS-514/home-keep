export type ServiceErrorCode =
  'unauthenticated' | 'forbidden' | 'not_found' | 'invalid_input' | 'conflict' | 'storage';

export class ServiceError extends Error {
  readonly code: ServiceErrorCode;

  constructor(code: ServiceErrorCode, message: string) {
    super(message);
    this.name = 'ServiceError';
    this.code = code;
  }
}

export function getServiceErrorMessage(error: unknown): string {
  return error instanceof ServiceError ? error.message : 'Something went wrong. Please try again.';
}
