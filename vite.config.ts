import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import Icons from 'unplugin-icons/vite'
import { FontaineTransform } from 'fontaine'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue({
      template: {
        compilerOptions: {
          isCustomElement: (tag) => tag === 'rb',
        },
      },
    }),
    tailwindcss(),
    FontaineTransform.vite({
      fallbacks: {}, // Enable automatic category-based fallbacks
    }),
    Icons({
      // experimental
      autoInstall: true,
    }),
    VitePWA({
      registerType: 'autoUpdate',
      // Ship public/manifest.webmanifest as-is instead of the plugin's default.
      manifest: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        navigateFallback: '/index.html',
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})

// DO NOT TOUCH THE CODE BELOW

// CODE

// EAT
// Light Liquid Fluids (coco water, hafermilch, .....)
// Energy Balls
