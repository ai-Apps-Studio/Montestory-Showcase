import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Alias pentru a importa direct din directorul rădăcină
      '@root': path.resolve(__dirname, './'),
    },
  },
  server: {
    // This is the crucial part that connects the frontend dev server
    // to the Firebase Functions emulator.
    proxy: {
      '/ai-play-learn-app/us-central1': {
        target: 'http://127.0.0.1:5001',
        changeOrigin: true,
      },
    },
  },
})