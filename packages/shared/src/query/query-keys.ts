export const authKeys = {
  all: ['auth'] as const,
  health: () => ['auth', 'health'] as const,
  me: () => ['auth', 'me'] as const,
  exportData: () => ['auth', 'export'] as const,
};

export const workspaceKeys = {
  all: ['workspace'] as const,
  hydrated: () => ['workspace', 'hydrated'] as const,
};

export const appliancesKeys = {
  all: ['appliances'] as const,
  list: (params?: Record<string, unknown>) => ['appliances', 'list', params ?? {}] as const,
  detail: (id: string) => ['appliances', 'detail', id] as const,
};

export const purchasesKeys = {
  all: ['purchases'] as const,
  list: (params?: Record<string, unknown>) => ['purchases', 'list', params ?? {}] as const,
  detail: (id: string) => ['purchases', 'detail', id] as const,
};

export const warrantiesKeys = {
  all: ['warranties'] as const,
  list: (params?: Record<string, unknown>) => ['warranties', 'list', params ?? {}] as const,
};

export const returnWindowsKeys = {
  all: ['return-windows'] as const,
  list: (params?: Record<string, unknown>) => ['return-windows', 'list', params ?? {}] as const,
};

export const documentsKeys = {
  all: ['documents'] as const,
  list: (params?: Record<string, unknown>) => ['documents', 'list', params ?? {}] as const,
  detail: (id: string) => ['documents', 'detail', id] as const,
};

export const remindersKeys = {
  all: ['reminders'] as const,
  list: (params?: Record<string, unknown>) => ['reminders', 'list', params ?? {}] as const,
  detail: (id: string) => ['reminders', 'detail', id] as const,
};

export const notificationsKeys = {
  all: ['notifications'] as const,
  list: (params?: Record<string, unknown>) => ['notifications', 'list', params ?? {}] as const,
};

export const issuesKeys = {
  all: ['issues'] as const,
  list: (params?: Record<string, unknown>) => ['issues', 'list', params ?? {}] as const,
  detail: (id: string) => ['issues', 'detail', id] as const,
};

export const repairsKeys = {
  all: ['repairs'] as const,
  list: (params?: Record<string, unknown>) => ['repairs', 'list', params ?? {}] as const,
  detail: (id: string) => ['repairs', 'detail', id] as const,
};

export const maintenanceKeys = {
  all: ['maintenance'] as const,
  list: (params?: Record<string, unknown>) => ['maintenance', 'list', params ?? {}] as const,
  detail: (id: string) => ['maintenance', 'detail', id] as const,
};

export const householdsKeys = {
  all: ['households'] as const,
  list: () => ['households', 'list'] as const,
  detail: (id: string) => ['households', 'detail', id] as const,
  invites: () => ['households', 'invites'] as const,
  shares: (id: string) => ['households', 'shares', id] as const,
};

export const decoderKeys = {
  all: ['decoder'] as const,
  search: (params?: Record<string, unknown>) => ['decoder', 'search', params ?? {}] as const,
  detail: (idOrSlug: string) => ['decoder', 'detail', idOrSlug] as const,
};

export const catalogueKeys = {
  all: ['catalogue'] as const,
  categories: () => ['catalogue', 'categories'] as const,
  brands: () => ['catalogue', 'brands'] as const,
  models: (params?: Record<string, unknown>) => ['catalogue', 'models', params ?? {}] as const,
};

