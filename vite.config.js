import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'favicon.ico',
        'images/logo.png',
        'images/icon-192.png',
        'images/icon-512.png',
        'images/no-internet.svg',
        'data/candidates.json',
        'offline.html',
      ],
      manifest: {
        name: 'Ona Wakenya - Truth Platform',
        short_name: 'Ona Wakenya',
        description: 'Anonymous political truth platform. Offline-capable.',
        theme_color: '#2563eb',
        background_color: '#2563eb',
        display: 'standalone',
        orientation: 'portrait-primary',
        scope: '/',
        start_url: '/',
        icons: [
          { src: '/images/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
          { src: '/images/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
        categories: ['news', 'politics', 'social'],
        shortcuts: [
          { name: 'Vote Now', short_name: 'Vote', url: '/polls' },
          { name: 'Security Alerts', short_name: 'Alerts', url: '/security-alerts' },
          { name: 'Election HQ', short_name: 'Election', url: '/election-hq' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,json,svg,png,jpg,jpeg,webp,ico,woff2}'],
        globIgnores: ['**/apps/**', '**/images/candidates/**'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/apps\//],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/pbemudxkijxzopmjwexz\.supabase\.co\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'supabase-api',
              expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 },
              networkTimeoutSeconds: 5,
            },
          },
          {
            urlPattern: /\/images\/candidates\/.*\.(jpg|jpeg|png|webp)$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'candidate-images',
              expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
          {
            urlPattern: /\/apps\/.*\.apk$/i,
            handler: 'NetworkOnly',
          },
        ],
      },
      devOptions: {
        enabled: true,
        type: 'module',
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@public': path.resolve(__dirname, 'public'),
    },
  },
  server: {
    port: 5173,
    host: true,
    open: false,
  },
  preview: {
    port: 4173,
    host: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          supabase: ['@supabase/supabase-js'],
          maps: ['leaflet', 'react-leaflet'],
        },
      },
    },
  },
});