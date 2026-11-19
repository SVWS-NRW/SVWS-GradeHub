// Verstaendliche Fehlertexte fuer Antworten des SVWS-Servers.
//
// Der SVWS-Server antwortet auf ein nicht vorhandenes Schema mit 403 (nicht 404).
// Ein 403 kann daher ein falsches Schema oder fehlende Rechte des Benutzers bedeuten;
// 401 bedeutet falsche Zugangsdaten.

export function serverFehlerText(status: number, schema: string, was: string): string {
  const schemaName = schema.trim() !== '' ? `„${schema.trim()}“` : '(leer)'
  switch (status) {
    case 401:
      return `Anmeldung am SVWS-Server fehlgeschlagen: Benutzername oder Kennwort sind falsch.`
    case 403:
      return `Zugriff vom SVWS-Server verweigert (403). Bitte prüfen: Gibt es das Schema ${schemaName} auf diesem Server? `
        + `Der Server meldet ein unbekanntes Schema ebenfalls mit 403. `
        + `Andernfalls fehlen dem Benutzer die Rechte für das Schema.`
    case 404:
      return `${was} wurde auf dem SVWS-Server nicht gefunden (404). Bitte Server-URL und Schema ${schemaName} prüfen.`
    default:
      if (status >= 500) {
        return `Der SVWS-Server meldet einen Fehler (${status}). ${was} ist derzeit nicht möglich.`
      }
      return `${was} ist fehlgeschlagen (${status}).`
  }
}
