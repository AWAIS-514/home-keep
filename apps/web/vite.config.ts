import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      'react-native': 'react-native-web',
      '@homekeep/shared': path.resolve(__dirname, '../../packages/shared/src/index.ts'),
      '@homekeep/ui': path.resolve(__dirname, '../../packages/ui/src/index.ts'),
      '@homekeep/navigation': path.resolve(__dirname, '../../packages/navigation/src/index.ts'),
      '@homekeep/features': path.resolve(__dirname, '../../packages/features/src/index.ts'),
    },
  },
  ssr: {
    noExternal: [
      'react-native-web',
      '@homekeep/shared',
      '@homekeep/ui',
      '@homekeep/navigation',
      '@homekeep/features',
    ],
  },
});
