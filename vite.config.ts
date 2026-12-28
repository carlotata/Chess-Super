import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.png', 'brand-icon.png'],
      manifest: {
        name: 'Chess Super',
        short_name: 'Chess Super',
        description: 'Pure 2.5D tactical chess with Passive, Active, and Ultimate piece abilities.',
        theme_color: '#0F1218',
        background_color: '#0F1218',
        display: 'standalone',
        orientation: 'any',
        icons: [
          {
            src: 'brand-icon.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
  worker: {
    format: 'es',
  },
});
