export const DOCUMENTS_ENDPOINTS = {
  list: '/api/v1/documents',
  upload: '/api/v1/documents',
  manualLink: '/api/v1/documents/manual-link',
  detail: (id: string) => `/api/v1/documents/${id}`,
  download: (id: string) => `/api/v1/documents/${id}/download`,
  remove: (id: string) => `/api/v1/documents/${id}`,
} as const;
