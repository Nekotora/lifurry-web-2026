import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/postcss';
import autoprefixer from 'autoprefixer';

export default defineConfig({
  base: './',
  server: {
    port: 3000,
    host: '0.0.0.0',
    allowedHosts: ['www.mitanmime.cn', 'localhost', '127.0.0.1', '::1','www.lifurry.com','lifurry.com','lifurry.mitanmime.com'],
    hmr: { protocol: 'wss', host: 'www.lifurry.com', clientPort: 443 },
    proxy: {
      // '/api': {
      //   target: 'http://127.0.0.1:3001',
      //   changeOrigin: true,
      //   secure: false,
      // },
      // '/uploads': {
      //   target: 'http://127.0.0.1:3001',
      //   changeOrigin: true,
      //   secure: false,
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
  css: {
    postcss: {
      plugins: [
        tailwindcss(),
        autoprefixer,
      ],
    },
  },
});
