import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://167.71.21.57:3000',
        changeOrigin: true,
      },
      '/socket.io': {
        target: 'http://167.71.21.57:3000',
        ws: true,
        changeOrigin: true,
      },
    },
  },
})
