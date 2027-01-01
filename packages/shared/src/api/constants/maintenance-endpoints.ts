export const MAINTENANCE_ENDPOINTS = {
  listTasks: '/api/v1/maintenance/tasks',
  createTask: '/api/v1/maintenance/tasks',
  taskDetail: (id: string) => `/api/v1/maintenance/tasks/${id}`,
  updateTask: (id: string) => `/api/v1/maintenance/tasks/${id}`,
  removeTask: (id: string) => `/api/v1/maintenance/tasks/${id}`,
  completeTask: (id: string) => `/api/v1/maintenance/tasks/${id}/complete`,
  skipTask: (id: string) => `/api/v1/maintenance/tasks/${id}/skip`,
  rescheduleTask: (id: string) => `/api/v1/maintenance/tasks/${id}/reschedule`,
} as const;
