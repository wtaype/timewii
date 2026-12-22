// @ts-check
import { defineConfig, passthroughImageService } from 'astro/config';
import { linkweb } from './src/wii.js';

export default defineConfig({
  devToolbar: { enabled: false },
  site: linkweb,
  base: '/',
  compressHTML: true,

  // 🌐 Bilingüe nativo: Español principal (/) + Inglés secundario (/en/...)
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: { prefixDefaultLocale: false }
  },

  // ⚡ Precarga instantánea en hover sobre cualquier enlace
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover'
  },

  // 🚀 CSS por ruta vía CSS_MAP (?inline) — sin fugas cruzadas ni HTML inflado
  build: {
    inlineStylesheets: 'auto'
  },

  image: {
    service: passthroughImageService()
  },

  vite: {
    build: {
      target: 'esnext',
      minify: true,
      cssMinify: true,
      cssCodeSplit: true,
      sourcemap: false,
      chunkSizeWarningLimit: 800,
      rollupOptions: {
        output: {
          manualChunks(id) {
            const norm = id.replace(/\\/g, '/');
            if (norm.includes('/node_modules/astro/')) return 'astro-core';
            if (
              norm.includes('/src/core/widev/') ||
              norm.includes('/src/core/layouts/principal.js') ||
              norm.includes('/src/feature/general/lib/tituloTimekeeper.js')
            ) {
              return 'principal';
            }
          }
        }
      }
    }
  }
});
