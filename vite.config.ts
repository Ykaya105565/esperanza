import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';

export default defineConfig({
  base: '/esperanza/',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png'],
      manifest: {
        name: 'Esperanza — Aprende Español',
        short_name: 'Esperanza',
        description: 'Özgür ve Özge için İspanyolca öğrenme yolculuğu',
        theme_color: '#D66A2C',
        background_color: '#FBF6EB',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/esperanza/',
        start_url: '/esperanza/',
        icons: [
          { src: '/esperanza/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/esperanza/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/esperanza/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\.anthropic\.com\/.*/i,
            handler: 'NetworkOnly',
          },
          {
            urlPattern: /\.(?:mp3|wav|ogg)$/,
            handler: 'CacheFirst',
            options: { cacheName: 'audio-cache', expiration: { maxEntries: 100 } },
          },
        ],
      },
    }),
  ],
});
