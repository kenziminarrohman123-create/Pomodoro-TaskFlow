import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'TaskFlow Kanban - Study Planner',
        short_name: 'TaskFlow',
        description: 'Workspace Produktivitas & Manajemen Tugas Kuliah',
        theme_color: '#4F46E5',
        background_color: '#F8FAFC',
        display: 'standalone', // Membuat aplikasi terbuka tanpa address bar browser!
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
})