import type { Placements } from '../astro/chart'
import { houseOf, PLANETS, type Planet } from '../astro/zodiac'
import { en } from '../i18n/en'
import type { Words } from '../i18n/words'

export type Section = 'personality' | 'work' | 'relationships'
export type Rule = {
  id: string
  section: Section
  /** What the reading says. */
  text: string
  /** The placement behind it, as a short label. */
  placement: string
  /** Why the tradition connects the placement to the reading. */
  reason: string
  /** What to highlight on the chart. */
  house: number | null
  planet: Planet | 'ascendant' | null
}

/** Every rule that applies to a chart. The same placements give the same rules, with the same ids, in every language. */
export function rulesFor({ ascendant, planets }: Placements, words: Words = en): Rule[] {
  const { placement, reasons, texts, signs } = words
  const nameOf = (planet: Planet) => words.planets[planet].name
  const rules: Rule[] = []
  const house = (planet: Planet) => {
    const { sign } = planets[planet]
    return ascendant === null || sign === null ? null : houseOf(sign, ascendant)
  }
  const sign = (planet: Planet, section: Section, lines: string[], reason: string) => {
    const at = planets[planet].sign
    if (at === null) return
    rules.push({ id: `${planet}-sign`, section, text: lines[at], placement: placement.inSign(nameOf(planet), signs[at]), reason, house: house(planet), planet })
  }

  if (ascendant !== null) {
    rules.push({
      id: 'rising-sign', section: 'personality', text: texts.RISING[ascendant], placement: placement.rising(signs[ascendant]), house: 1, planet: 'ascendant',
      reason: reasons.rising,
    })
  }
  sign('moon', 'personality', texts.MOON, reasons.moon)
  const star = planets.moon.nakshatra
  if (star !== null) {
    rules.push({
      id: 'moon-nakshatra', section: 'personality', text: texts.NAKSHATRA[star], placement: placement.moonIn(words.nakshatras[star]), house: house('moon'), planet: 'moon',
      reason: reasons.nakshatra,
    })
  }

  sign('mercury', 'work', texts.MERCURY, reasons.mercury)
  sign('venus', 'relationships', texts.VENUS, reasons.venus)

  if (ascendant !== null) {
    const houses = [
      { number: 10, section: 'work', bySign: texts.TENTH_SIGN, byPlanet: texts.IN_TENTH },
      { number: 7, section: 'relationships', bySign: texts.SEVENTH_SIGN, byPlanet: texts.IN_SEVENTH },
    ] as const
    for (const { number, section, bySign, byPlanet } of houses) {
      const at = (ascendant + number - 1) % 12
      rules.push({
        id: `house-${number}-sign`, section, text: bySign[at], placement: placement.signInHouse(signs[at], number), house: number, planet: null,
        reason: `${reasons.house[number]} ${reasons.signThere}`,
      })
      for (const planet of PLANETS) {
        if (house(planet) !== number) continue
        rules.push({
          id: `house-${number}-${planet}`, section, text: byPlanet[planet], placement: placement.planetInHouse(nameOf(planet), number), house: number, planet,
          reason: `${reasons.house[number]} ${reasons.planetThere}`,
        })
      }
    }
  }
  return rules
}

export type Fact = { id: string; text: string }

/** Plain statements of where things are, for questions about the chart itself. */
export function factsFor({ ascendant, planets }: Placements, { facts, planets: names, signs }: Words = en): Fact[] {
  return [
    { id: 'fact-ascendant', text: ascendant === null ? facts.noTime : facts.rising(signs[ascendant]) },
    ...PLANETS.map((planet) => {
      const { sign } = planets[planet]
      const { name } = names[planet]
      const text = sign === null ? facts.unknown(name) : facts.planet(name, signs[sign], ascendant === null ? null : houseOf(sign, ascendant))
      return { id: `fact-${planet}`, text }
    }),
  ]
}
