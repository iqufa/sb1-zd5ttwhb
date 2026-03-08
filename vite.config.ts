import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/moppy': {
        target: 'https://pc.moppy.jp',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/moppy/, ''),
        secure: false,
      },
      '/api/hapitas': {
        target: 'https://hapitas.jp',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/hapitas/, ''),
        secure: false,
      },
      '/api/tamaru': {
        target: 'https://tamaru-mall.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/tamaru/, ''),
        secure: false,
      },
    },
  },
})
