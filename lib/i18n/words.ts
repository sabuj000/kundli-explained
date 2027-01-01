import type { BirthError } from '../astro/chart'
import type { Planet } from '../astro/zodiac'
import type { Section } from '../reading/rules'

/** Readings for one language. Lists run from Aries to Pisces, or from Ashwini to Revati. */
export type Texts = {
  RISING: string[]
  MOON: string[]
  NAKSHATRA: string[]
  MERCURY: string[]
  TENTH_SIGN: string[]
  SEVENTH_SIGN: string[]
  VENUS: string[]
  IN_TENTH: Record<Planet, string>
  IN_SEVENTH: Record<Planet, string>
}

/** Everything the app says in one language. TypeScript reports any text a language is missing. */
export type Words = {
  signs: readonly string[]
  nakshatras: readonly string[]
  planets: Record<Planet, { name: string; short: string }>
  texts: Texts
  placement: {
    rising: (sign: string) => string
    inSign: (planet: string, sign: string) => string
    moonIn: (nakshatra: string) => string
    signInHouse: (sign: string, house: 7 | 10) => string
    planetInHouse: (planet: string, house: 7 | 10) => string
  }
  reasons: {
    rising: string
    moon: string
    nakshatra: string
    mercury: string
    venus: string
    house: Record<7 | 10, string>
    signThere: string
    planetThere: string
  }
  facts: {
    noTime: string
    rising: (sign: string) => string
    planet: (planet: string, sign: string, house: number | null) => string
    unknown: (planet: string) => string
  }
  ui: {
    headline: string
    intro: string
    date: string
    dateHint: string
    yourDate: string
    time: string
    unknownTime: string
    place: string
    placeHint: string
    placesFailed: string
    noPlace: string
    places: string
    draw: string
    onDevice: string
    needDate: string
    needTime: string
    needPlace: string
    errors: Record<BirthError, string>
    noTimeTitle: string
    born: (date: string, time: string | null, place: string) => string
    startAgain: string
    noteNoTime: string
    noteMoon: (from: string, to: string) => string
    noteStar: string
    noteNear: string
    noteRepeated: string
    sections: Record<Section, string>
    why: string
    download: string
    downloading: string
    downloadNote: string
    downloaded: string
    downloadFailed: string
    ask: string
    question: string
    questionHint: string
    askButton: string
    asking: string
    askNote: string
    notCovered: string
    blocked: string
    blockedCare: string
    busy: (minutes: number | null) => string
    failed: string
    disclaimer: string
    settings: string
    placeData: string
    counting: string
    boardLabel: string
    chartLabel: string
    emptyChart: string
    chartHelp: string
    listHouses: string
    house: (house: number, sign: string, planets: string) => string
    houseMeanings: Record<1 | 4 | 7 | 10, string>
    signsThatDay: string
    or: (first: string, second: string) => string
    language: string
  }
}
