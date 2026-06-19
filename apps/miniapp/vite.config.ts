import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Dev'da /api so'rovlari Django backend'ga uzatiladi
    proxy: {
      '/api': 'http://localhost:8000',
    },
  },
})
