export const ISSUES_ENDPOINTS = {
  list: '/api/v1/issues',
  create: '/api/v1/issues',
  detail: (id: string) => `/api/v1/issues/${id}`,
  update: (id: string) => `/api/v1/issues/${id}`,
  remove: (id: string) => `/api/v1/issues/${id}`,
} as const;
