import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Use '/' for local development, '/upgraded-sniffle/' for GitHub Pages
  base: '/',
  server: {
    port: 5173
  }
})
