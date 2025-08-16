import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        // Punct de intrare pentru aplicația principală "Studio"
        main: path.resolve(__dirname, 'index.html'),
        // Punct de intrare pentru aplicația "Sparkles PWA"
        sparkles: path.resolve(__dirname, 'packages/sparkles-pwa/sparkles.html'),
      },
    },
  },
  resolve: {
    alias: {
      // Alias pentru sursa aplicației principale 'studio' (momentan în src)
      '@': path.resolve(__dirname, './src'),
      // Alias-uri pentru pachetele din monorepo pentru a permite importuri curate
      '@/shared': path.resolve(__dirname, './packages/shared'),
      '@/sparkles-pwa': path.resolve(__dirname, './packages/sparkles-pwa/src'),
      '@/studio': path.resolve(__dirname, './packages/studio/src'),
    },
  },
  server: {
    // Conectează serverul de dezvoltare frontend la emulatorul Firebase Functions
    proxy: {
      '/ai-play-learn-app/us-central1': {
        target: 'http://127.0.0.1:5001',
        changeOrigin: true,
      },
    },
  },
})
