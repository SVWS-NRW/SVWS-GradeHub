import { fileURLToPath, URL } from 'node:url'
import { readFileSync } from 'node:fs'

import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

const { version } = JSON.parse(readFileSync('./package.json', 'utf-8')) as { version: string }

// SVWSSERVER_*/ADMINTOOL_* aus der .env sind reine Entwickler-Vorbelegungen und
// duerfen nur im Dev-Server sichtbar sein. Im Build wuerde Vite sie sonst fest ins
// Bundle schreiben (siehe ADR-0010).
const DEV_ENV_PREFIXES = ['VITE_', 'SVWSSERVER_', 'ADMINTOOL_']
const BUILD_ENV_PREFIXES = ['VITE_']

export default defineConfig(({ command }) => ({
  base: './',
  plugins: [
    vue(),
    {
      name: 'offline-classic-script-html',
      transformIndexHtml: {
        order: 'post',
        handler(html) {
          return html
            .replace(
              /<script[^>]*src="\.\/assets\/app\.js"[^>]*><\/script>/,
              '<script type="module" src="./assets/app.js"></script>',
            )
            .replace(
              /<link\s+rel="stylesheet"\s+crossorigin\s+href="\.\/assets\/app\.css">/,
              '<link rel="stylesheet" href="./assets/app.css">',
            )
        },
      },
    },
  ],
  define: {
    __APP_VERSION__: JSON.stringify(version),
  },
  envPrefix: command === 'serve' ? DEV_ENV_PREFIXES : BUILD_ENV_PREFIXES,
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
    sourcemapIgnoreList: (sourcePath) => sourcePath.includes('node_modules'),
  },
  build: {
    rollupOptions: {
      output: {
        entryFileNames: 'assets/app.js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: assetInfo => {
          if (assetInfo.names?.some(n => n.endsWith('.css'))) {
            return 'assets/app.css'
          }
          return 'assets/[name][extname]'
        },
      },
    },
  },
}))
