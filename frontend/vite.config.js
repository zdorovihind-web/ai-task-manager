import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // чтобы Vite слушал не только localhost внутри контейнера
    port: 5173,
    proxy: {
      '/tasks': process.env.BACKEND_URL || 'http://localhost:4000',
      '/health': process.env.BACKEND_URL || 'http://localhost:4000',
    },
  },
});
