// vite.config.js
// ─────────────────────────────────────────────────────────────
// Vite is the build tool replacing Create React App.
// It starts the dev server, handles hot reloading, and builds
// the production bundle.
//
// Changes from default:
//   • Added @tailwindcss/vite plugin (Tailwind v4 approach — no postcss.config.js needed)
//   • Added @ path alias so imports can be written as @/components/X
//     instead of ../../components/X
// ─────────────────────────────────────────────────────────────

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [
    react(),          // React JSX support + fast refresh
    tailwindcss(),    // Tailwind v4 — no postcss.config.js needed
  ],
  resolve: {
    alias: {
      // @ maps to the src/ folder
      // Example: import X from '@/utils/api' works from anywhere
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    // Proxy /api requests to the FastAPI backend during development
    // So you can call /api/issues and it goes to localhost:8000/issues
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api/, ''),
      },
    },
  },
})
