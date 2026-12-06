# ADR-0010: `.env` nur im Dev-Server – keine Vorbelegungen im Release-Bundle

| Feld        | Wert                                              |
|-------------|---------------------------------------------------|
| **ID**      | ADR-0010                                          |
| **Titel**   | `.env` nur im Dev-Server – keine Vorbelegungen im Release-Bundle |
| **Status**  | Akzeptiert                                        |
| **Datum**   | 2026-11-19                                        |
| **Autor**   | FPfotenhauer                                      |
| **Projekt** | SVWS-GradeHub                                     |
| **Abhängig von** | ADR-0001 (Browser-First-Architektur), ADR-0008 (Electron) |

---

## Kontext

Die Startseite (`StartView.vue`) belegt die Felder für die Verbindung zum SVWS-Server
(Host, Port, Schema, Benutzer) aus `import.meta.env` vor. Die Werte kommen aus der lokalen
`.env` und sollen Entwicklern das wiederholte Eintippen ersparen.

In beiden Vite-Configs war `envPrefix: ['VITE_', 'SVWSSERVER_', 'ADMINTOOL_']` gesetzt.
Vite liest die `.env` aber nicht nur im Dev-Server, sondern auch bei `vite build`, und
ersetzt `import.meta.env` durch ein Objekt mit allen passenden Variablen. Die Werte stehen
damit als Klartext im ausgelieferten `assets/app.js`.

Folge im Release 1.0.2: Alle Varianten (Webserver-ZIP, Node-Server-ZIP, AppImage,
Windows-Setup) belegten die Felder mit `https://localhost:8443`, Schema `gesamtschule`
und Benutzer `Admin` vor – also mit der lokalen Entwicklerkonfiguration des Build-Rechners.
Ein Passwort war nicht enthalten, weil `.env.example` ausdrücklich davor warnt. Das
Verfahren hätte ein dort eingetragenes Passwort aber genauso ausgeliefert.

## Entscheidung

1. **Die `.env` gilt nur für den Dev-Server.** Die Vite-Configs setzen `envPrefix`
   abhängig vom Kommando:
   - `vite` / `vite dev` (`command === 'serve'`): `['VITE_', 'SVWSSERVER_', 'ADMINTOOL_']`
   - `vite build`: nur `['VITE_']`
2. **Kein `VITE_SVWS_*` in der `.env` des Build-Rechners.** `VITE_` bleibt im Build
   freigegeben, weil Vite einen nicht leeren Präfix verlangt. Die Prüfung (Punkt 3)
   fängt `VITE_SVWS_*` trotzdem ab.
3. **Automatische Prüfung vor dem Packen.** `scripts/check-bundle-env.mjs` durchsucht
   alle `.js`-Dateien in `dist/` nach `SVWSSERVER_*`, `VITE_SVWS_*` und `ADMINTOOL_*`
   und bricht mit Exit-Code 1 ab. Aufgerufen von `release:build`, `package:offline` und
   `package:server`.
4. **Laufzeit-Konfiguration bleibt `config.js`.** Was im Betrieb einstellbar sein soll
   (z. B. `admintoolVisible`, `mailServerUrl`), gehört in `window.GRADEHUB_CONFIG` und
   nicht in Build-Variablen.

## Konsequenzen

- Im Release sind die Verbindungsfelder leer; Nutzer tragen Server, Schema und Benutzer
  selbst ein.
- Im Dev-Server ändert sich nichts.
- Ein Release, das versehentlich mit erweitertem `envPrefix` gebaut wird, wird nicht
  gepackt.
- Das bereits ausgelieferte Release 1.0.2 enthält die Werte weiterhin; behoben wird das
  erst mit dem nächsten Release.

## Verworfene Alternativen

- **Fallbacks in `StartView.vue` nur bei `import.meta.env.DEV` auswerten:** Die Felder
  wären leer, die Werte stünden aber weiter im Bundle-Objekt `import.meta.env`.
- **Vorbelegung über `config.js` (z. B. `defaultSchema`):** Denkbar, falls Schulen eine
  Vorbelegung ausdrücklich wünschen. Dann bewusst pro Installation, nicht über den
  Build-Rechner. Derzeit nicht nötig.

## Nachtrag 2026-12-06: Vorbelegung durch den SVWS-Tools-Installer

Der Electron-Installer der SVWS-Tools (SVWS-Tools ADR 002) liefert unter `../start/svws-tools-config.js`
die Datei, die `window.SVWS_TOOLS_CONFIG = { serverUrl, schema }` setzt. Wie in SVWS-Import und
SVWS-Conference bindet `index.html` sie optional ein, und `StartView.vue` nutzt die Werte als letzten
Fallback (nach gespeicherter Eingabe und Dev-`.env`). Das ist die oben verworfene Variante "pro
Installation statt Build-Rechner": Im Bundle stehen keine Werte, es werden nur Server-URL und Schema
übergeben, keine Zugangsdaten. Außerhalb der SVWS-Tools fehlt die Datei und nichts ändert sich.
