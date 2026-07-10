import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  root: path.resolve(__dirname, 'admin-site'),
  publicDir: path.resolve(__dirname, 'public'),
  envDir: __dirname,
  server: {
    port: 7001,
    strictPort: true,
    host: '0.0.0.0',
    allowedHosts: ['www.mitanmime.cn', 'localhost', '127.0.0.1', '::1','www.lifurry.com','lifurry.com','lifurry.mitanmime.com'],
    proxy: {
      // '/api': {
      //   target: 'http://localhost:3001',
      //   changeOrigin: true,
      // },
      // '/uploads': {
      //   target: 'http://localhost:3001',
      //   changeOrigin: true,
      // },
    },
  },
  plugins: [react()],
  optimizeDeps: {
    entries: ['index.html'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  build: {
    outDir: path.resolve(__dirname, 'dist-admin'),
    emptyOutDir: true,
  },
});
