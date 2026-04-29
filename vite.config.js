import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['LOGO-UT-BULAT.png', 'track-ut-ori_192.png', 'track-ut-ori_512.png'],
      manifest: {
        name: 'Tracking UT',
        short_name: 'Tracker UT',
        description: 'Aplikasi Tracking Kuliah Universitas Terbuka',
        theme_color: '#0f172a',
        background_color: '#f8fafc',
        icons: [
          {
            src: 'track-ut-ori_192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'track-ut-ori_512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ]
})
