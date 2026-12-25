import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  server: { proxy: { '/api': { target: loadEnv(mode, '.', '').VITE_API_URL || 'https://localhost:7001', changeOrigin: true, secure: false } } },
}))
