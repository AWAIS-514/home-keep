export const PURCHASES_ENDPOINTS = {
  list: '/api/v1/purchases',
  create: '/api/v1/purchases',
  detail: (id: string) => `/api/v1/purchases/${id}`,
  update: (id: string) => `/api/v1/purchases/${id}`,
  archive: (id: string) => `/api/v1/purchases/${id}/archive`,
  linkAppliances: (id: string) => `/api/v1/purchases/${id}/appliances`,
  exportCsv: '/api/v1/purchases/export',
} as const;
