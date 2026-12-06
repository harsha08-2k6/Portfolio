import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  base: '/city/',
  plugins: [react()],
  server: {
    port: 3000,
    strictPort: true,
    watch: {
      ignored: ['**/dist/**', '**/.dist/**'],
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
});