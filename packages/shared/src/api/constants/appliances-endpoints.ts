export const APPLIANCES_ENDPOINTS = {
  list: '/api/v1/appliances',
  create: '/api/v1/appliances',
  detail: (id: string) => `/api/v1/appliances/${id}`,
  update: (id: string) => `/api/v1/appliances/${id}`,
  remove: (id: string) => `/api/v1/appliances/${id}`,
  uploadImage: (id: string) => `/api/v1/appliances/${id}/image`,
  image: (id: string) => `/api/v1/appliances/${id}/image`,
} as const;
