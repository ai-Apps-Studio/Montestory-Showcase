import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Proxy API requests to the Firebase Functions emulator
    proxy: {
      // Requests to /api will be forwarded to the functions emulator
      '/api': {
        target: 'http://127.0.0.1:5001/ai-play-learn-app/us-central1',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})
