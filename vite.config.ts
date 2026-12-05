import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Served from https://flexfightmaster.github.io/physical-fitness/ on GitHub Pages,
// so every asset URL has to start with /physical-fitness/.
export default defineConfig({
  base: '/physical-fitness/',
  define: {
    __BUILD_TIME__: JSON.stringify(new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC'),
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Physical Fitness',
        short_name: 'Fitness',
        description: 'Follow a training programme, log every run and lift, and let check-ins gate progression.',
        theme_color: '#2448c9',
        background_color: '#eef1f4',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/physical-fitness/',
        scope: '/physical-fitness/',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
