import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    include: ['src/**/*.test.{js,jsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/main.jsx', 'src/services/authService.js', 'src/utils/offerPricing.js'],
      exclude: ['**/*.test.{js,jsx}'],
      reporter: ['text', 'html'],
    },
  },
})
