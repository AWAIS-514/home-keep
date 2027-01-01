export const CATALOGUE_ENDPOINTS = {
  categories: '/api/v1/catalogue/categories',
  categoryDetail: (id: string) => `/api/v1/catalogue/categories/${id}`,
  brands: '/api/v1/catalogue/brands',
  brandDetail: (id: string) => `/api/v1/catalogue/brands/${id}`,
  models: '/api/v1/catalogue/models',
  modelDetail: (id: string) => `/api/v1/catalogue/models/${id}`,
} as const;
