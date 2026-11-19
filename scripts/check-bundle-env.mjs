// Prueft das gebaute Bundle in dist/ auf eingebackene Entwickler-Vorbelegungen
// aus der .env (SVWSSERVER_*, VITE_SVWS_*, ADMINTOOL_*). Bricht mit Exit-Code 1 ab,
// wenn solche Werte gefunden werden (siehe ADR-0010).
// Aufruf: node scripts/check-bundle-env.mjs [verzeichnis]

import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'

const rootDir = path.resolve(process.argv[2] ?? 'dist')
const VERBOTEN = /\b(SVWSSERVER_[A-Z_]+|VITE_SVWS_[A-Z_]+|ADMINTOOL_[A-Z_]+)\s*:/g

function sammleJsDateien(dir) {
  const dateien = []
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) {
      dateien.push(...sammleJsDateien(full))
    } else if (name.endsWith('.js')) {
      dateien.push(full)
    }
  }
  return dateien
}

const funde = []
for (const datei of sammleJsDateien(rootDir)) {
  const inhalt = readFileSync(datei, 'utf8')
  for (const treffer of inhalt.matchAll(VERBOTEN)) {
    funde.push(`${path.relative(process.cwd(), datei)}: ${treffer[1]}`)
  }
}

if (funde.length > 0) {
  console.error('FEHLER: Das Bundle enthaelt Werte aus der .env:')
  for (const fund of [...new Set(funde)]) {
    console.error(`  ${fund}`)
  }
  console.error('Die .env darf nur im Dev-Server ausgewertet werden (envPrefix in vite*.config.ts pruefen).')
  process.exit(1)
}

console.log(`Bundle-Pruefung ok: keine .env-Vorbelegungen in ${path.relative(process.cwd(), rootDir) || '.'}`)
