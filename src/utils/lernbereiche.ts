// Lernbereichsnoten je Schulform, vgl. SVWS-Server:
// Jahrgaenge.getLernbereichsnote1Bezeichnung() / getLernbereichsnote2Bezeichnung()
// ENM: lernbereich1note = Lernbereich GL bzw. AL, lernbereich2note = Lernbereich NW

export interface Lernbereich {
  kuerzel: 'AL' | 'GL' | 'NW'
  bezeichnung: string
}

export interface Lernbereiche {
  lernbereich1: Lernbereich | null
  lernbereich2: Lernbereich | null
}

const ARBEITSLEHRE: Lernbereich = { kuerzel: 'AL', bezeichnung: 'Arbeitslehre' }
const GESELLSCHAFTSLEHRE: Lernbereich = { kuerzel: 'GL', bezeichnung: 'Gesellschaftslehre' }
const NATURWISSENSCHAFT: Lernbereich = { kuerzel: 'NW', bezeichnung: 'Naturwissenschaft' }

const SCHULFORMEN_OHNE_LERNBEREICHE = new Set(['BK', 'SB', 'WB', 'G'])

// Hier ist die Arbeitslehre weggefallen (APO-SI20)
const SCHULFORMEN_NUR_NW = new Set(['GE', 'SK', 'PS'])

export function getLernbereiche(schulform: string): Lernbereiche {
  if (SCHULFORMEN_OHNE_LERNBEREICHE.has(schulform)) {
    return { lernbereich1: null, lernbereich2: null }
  }

  if (SCHULFORMEN_NUR_NW.has(schulform)) {
    return { lernbereich1: null, lernbereich2: NATURWISSENSCHAFT }
  }

  return {
    lernbereich1: schulform === 'H' ? ARBEITSLEHRE : GESELLSCHAFTSLEHRE,
    lernbereich2: NATURWISSENSCHAFT,
  }
}
