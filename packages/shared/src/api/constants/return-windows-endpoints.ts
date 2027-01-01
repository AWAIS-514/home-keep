export const RETURN_WINDOWS_ENDPOINTS = {
  list: '/api/v1/return-windows',
  create: '/api/v1/return-windows',
  detail: (id: string) => `/api/v1/return-windows/${id}`,
  update: (id: string) => `/api/v1/return-windows/${id}`,
  remove: (id: string) => `/api/v1/return-windows/${id}`,
} as const;
