export const authKeys = {
  all: ['auth'] as const,
  health: () => ['auth', 'health'] as const,
  me: () => ['auth', 'me'] as const,
  exportData: () => ['auth', 'export'] as const,
};
