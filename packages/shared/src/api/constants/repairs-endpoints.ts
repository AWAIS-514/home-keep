export const REPAIRS_ENDPOINTS = {
  list: '/api/v1/repairs',
  create: '/api/v1/repairs',
  detail: (id: string) => `/api/v1/repairs/${id}`,
  update: (id: string) => `/api/v1/repairs/${id}`,
  remove: (id: string) => `/api/v1/repairs/${id}`,
} as const;
