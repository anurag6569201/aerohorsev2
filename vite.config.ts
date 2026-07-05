import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['react-simple-maps', 'prop-types']
  },
  build: {
    // Split heavyweight vendors into stable, cacheable chunks.
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (!id.includes('node_modules')) return undefined
          if (/node_modules\/(three|@react-three|three-stdlib)\//.test(id)) return 'three'
          if (/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return 'react'
          if (/node_modules\/(framer-motion|motion-dom|motion-utils)\//.test(id)) return 'motion'
          if (/node_modules\/(gsap|lenis)\//.test(id)) return 'scroll'
          if (/node_modules\/(react-simple-maps|d3-|topojson)/.test(id)) return 'maps'
          return undefined
        },
      },
    },
    chunkSizeWarningLimit: 1200,
  },
})
