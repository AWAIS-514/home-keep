export const WARRANTIES_ENDPOINTS = {
  list: '/api/v1/warranties',
  create: '/api/v1/warranties',
  detail: (id: string) => `/api/v1/warranties/${id}`,
  update: (id: string) => `/api/v1/warranties/${id}`,
  remove: (id: string) => `/api/v1/warranties/${id}`,
} as const;
