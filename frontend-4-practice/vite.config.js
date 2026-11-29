import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { apiServerPlugin } from './server/server.js';

export default defineConfig({
  plugins: [react(), apiServerPlugin()],
  server: {
    port: 3000, // Порт из задания
  },
});