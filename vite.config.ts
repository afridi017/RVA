import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Only scan the app entry. The repo root also holds unrelated reference HTML files.
  optimizeDeps: { entries: ['index.html'] },
  server: { host: true, allowedHosts: ['.e2b.app'] },
  preview: { host: true, allowedHosts: ['.e2b.app'] },
})
