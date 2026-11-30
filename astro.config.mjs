// @ts-check
import { defineConfig, passthroughImageService } from 'astro/config';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { linkweb } from './src/wii.js';

// https://astro.build/config
export default defineConfig({
  devToolbar: {
    enabled: false
  },

  site: linkweb,
  base: '/',
  compressHTML: true,

  // 🌐 Bilingüe nativo: Español principal (/) + Inglés secundario (/en/...)
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: {
      prefixDefaultLocale: false
    }
  },

  // ⚡ Precarga instantánea en hover sobre cualquier enlace
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover'
  },

  // 🚀 0 Archivos CSS bloqueantes: Inlining automático en HTML
  build: {
    inlineStylesheets: 'always'
  },

  image: {
    service: passthroughImageService()
  },

  // 📦 Code-Splitting Real Bajo Demanda por Feature + Minificación ESNext
  vite: {
    build: {
      target: 'esnext',
      minify: 'esbuild',
      cssMinify: true,
      cssCodeSplit: true,
      sourcemap: false,
      chunkSizeWarningLimit: 800
    }
  },

  // 🗜️ Minificación extrema de HTML y scripts inline en build final
  integrations: [
    {
      name: 'minify-html-critical',
      hooks: {
        'astro:build:done': async ({ dir }) => {
          const distDir = fileURLToPath(dir);
          const getHtmlFiles = (dirPath) => fs.readdirSync(dirPath, { withFileTypes: true })
            .flatMap((e) => (e.isDirectory()
              ? getHtmlFiles(path.join(dirPath, e.name))
              : e.name.endsWith('.html') ? [path.join(dirPath, e.name)] : []
            ));

          const minijs = (js) => js
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .split('\n')
            .map((l) => l.replace(/(?:^|[^:])\/\/.*$/, '').trim())
            .filter(Boolean)
            .join(' ');

          const minihtml = (html) => html
            .replace(/<script([^>]*)>([\s\S]*?)<\/script>/gi, (m, a, c) => (a.includes('src=') ? m : `<script${a}>${minijs(c)}</script>`))
            .replace(/\n\s*/g, '')
            .replace(/>\s+</g, '><')
            .replace(/\s{2,}/g, ' ')
            .replace(/<!--.*?-->/g, '')
            .trim();

          for (const file of getHtmlFiles(distDir)) {
            fs.writeFileSync(file, minihtml(fs.readFileSync(file, 'utf-8')), 'utf-8');
          }
        }
      }
    }
  ]
});
