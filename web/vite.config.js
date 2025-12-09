import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // TODO: Update base path to match your GitHub repository name
  base: '/your-repo-name/',
  server: {
    port: 5173
  }
})
