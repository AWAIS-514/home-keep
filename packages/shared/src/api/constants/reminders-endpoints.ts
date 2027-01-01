export const REMINDERS_ENDPOINTS = {
  list: '/api/v1/reminders',
  create: '/api/v1/reminders',
  detail: (id: string) => `/api/v1/reminders/${id}`,
  update: (id: string) => `/api/v1/reminders/${id}`,
  markRead: (id: string) => `/api/v1/reminders/${id}/read`,
  sendTest: (id: string) => `/api/v1/reminders/${id}/send-test`,
  remove: (id: string) => `/api/v1/reminders/${id}`,
} as const;
