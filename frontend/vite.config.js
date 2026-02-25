import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,      // listen on 0.0.0.0 so Docker can expose the port
    port: 5173,
    watch: {
      usePolling: true,   // required for hot reload inside Docker on macOS
      interval: 300,
    },
    proxy: {
      // Forward /api calls to the backend service (same as nginx does in prod)
      '/api': {
        target: 'http://backend:9000',
        changeOrigin: true,
      },
    },
  },
})
