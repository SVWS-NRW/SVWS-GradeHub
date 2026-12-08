import { fileURLToPath, URL } from 'node:url'
import { readFile, writeFile } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

const { version } = JSON.parse(readFileSync('./package.json', 'utf-8')) as { version: string }

// Offline-Build mit dist/index.html + dist/assets.
// Erzeugt ein klassisches IIFE-Script, damit file:// ohne ES-Module lauffaehig bleibt.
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
      async writeBundle() {
        const indexPath = resolve(process.cwd(), 'dist/index.html')
        const html = await readFile(indexPath, 'utf8')
        const rewritten = html
          .replace(/<script[^>]*type="module"[^>]*src="\.\/assets\/app\.js"[^>]*><\/script>/, '<script defer src="./assets/app.js"></script>')
          .replace(
            /<link\s+rel="stylesheet"\s+crossorigin\s+href="\.\/assets\/app\.css">/,
            '<link rel="stylesheet" href="./assets/app.css">',
          )

        if (rewritten !== html) {
          await writeFile(indexPath, rewritten, 'utf8')
        }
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
  build: {
    outDir: 'dist',
    modulePreload: false,
    cssCodeSplit: false,
    // Offline-Build ist bewusst eine einzige Datei; Vites 500-kB-Warnung hilft hier nicht.
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        format: 'iife',
        name: 'SVWSGradeHubApp',
        entryFileNames: 'assets/app.js',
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
