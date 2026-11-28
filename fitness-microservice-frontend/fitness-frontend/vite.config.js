import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Keycloak token requests go through the dev server so the browser sees them as
      // same-origin (localhost:5173). Cross-port requests to localhost:8181 can be blocked
      // by browser extensions, which silently breaks login. changeOrigin keeps the Host
      // header as localhost:8181, so tokens are still issued for that issuer.
      '/realms': {
        target: 'http://localhost:8181',
        changeOrigin: true,
      },
    },
  },
})
