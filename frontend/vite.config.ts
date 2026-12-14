import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: 5173,
    allowedHosts: true,
    proxy: {
      '/api/rag': {
        target: 'http://localhost:5678',
        changeOrigin: true,
        rewrite: () => '/webhook/prism-demo-chat',
      },
      '/api/train': {
        target: 'http://localhost:5678',
        changeOrigin: true,
        rewrite: () => '/webhook/prism-train-doc',
      },
    },
  },
});
