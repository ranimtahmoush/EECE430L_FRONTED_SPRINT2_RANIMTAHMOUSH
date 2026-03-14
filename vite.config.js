import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/auth': 'http://localhost:5000',
      '/transaction': 'http://localhost:5000',
      '/validate': 'http://localhost:5000',
      '/user': 'http://localhost:5000',
      '/admin': 'http://localhost:5000',
      '/p2p': 'http://localhost:5000',
      '/watchlist': 'http://localhost:5000',
      '/alerts': 'http://localhost:5000',
      '/notifications': 'http://localhost:5000',
      '/preferences': 'http://localhost:5000',
      '/analytics': 'http://localhost:5000',
      '/export': 'http://localhost:5000',
      '/backup': 'http://localhost:5000',
      '/data-quality': 'http://localhost:5000',
    }
  }
})
