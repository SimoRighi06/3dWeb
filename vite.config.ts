import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// One HTML entry per demo site: / = Pelèr Lake Suites, /piscina/ = Ondina.
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        peler: resolve(import.meta.dirname, 'index.html'),
        ondina: resolve(import.meta.dirname, 'piscina/index.html'),
      },
    },
  },
})
