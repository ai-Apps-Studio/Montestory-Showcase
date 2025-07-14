import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // When running the dev server, we want to proxy API requests to the functions emulator.
    // This is the same behavior that firebase.json provides for the hosting emulator.
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5001/ai-play-learn-app/us-central1',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})