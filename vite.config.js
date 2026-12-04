import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 900,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-core', test: /node_modules\/three\// },
            { name: 'r3f-ecosystem', test: /node_modules\/@react-three\// },
            { name: 'motion-audio', test: /node_modules\/(framer-motion|motion-dom|gsap|howler)\// },
          ],
        },
      },
    },
  },
})
