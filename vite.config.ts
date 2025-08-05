import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        sparkles: path.resolve(__dirname, 'sparkles.html'),
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
        // Connects the frontend dev server to the Firebase Functions emulator

    proxy: {
      '/ai-play-learn-app/us-central1': {
        target: 'http://127.0.0.1:5001',
        changeOrigin: true,
      },
    },
  },
})