import type { Placements } from '../astro/chart'
import { houseOf, NAKSHATRAS, PLANET_NAMES, PLANETS, SIGNS, type Planet } from '../astro/zodiac'
import { IN_SEVENTH, IN_TENTH, MERCURY, MOON, NAKSHATRA, RISING, SEVENTH_SIGN, TENTH_SIGN, VENUS } from './texts'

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

/** Every rule that applies to a chart. The same placements always give the same rules. */
export function rulesFor({ ascendant, planets }: Placements): Rule[] {
  const rules: Rule[] = []
  const house = (planet: Planet) => {
    const { sign } = planets[planet]
    return ascendant === null || sign === null ? null : houseOf(sign, ascendant)
  }
  const sign = (planet: Planet, section: Section, texts: string[], reason: string) => {
    const at = planets[planet].sign
    if (at === null) return
    rules.push({ id: `${planet}-sign`, section, text: texts[at], placement: `${PLANET_NAMES[planet].name} in ${SIGNS[at]}`, reason, house: house(planet), planet })
  }

  if (ascendant !== null) {
    rules.push({
      id: 'rising-sign', section: 'personality', text: RISING[ascendant], placement: `${SIGNS[ascendant]} rising`, house: 1, planet: 'ascendant',
      reason: 'The rising sign was on the eastern horizon when you were born. Tradition links it with your manner and how you approach life.',
    })
  }
  sign('moon', 'personality', MOON, 'In Vedic astrology the Moon stands for the mind and feelings, and its sign is often treated as your main sign.')
  const star = planets.moon.nakshatra
  if (star !== null) {
    rules.push({
      id: 'moon-nakshatra', section: 'personality', text: NAKSHATRA[star], placement: `Moon in ${NAKSHATRAS[star]}`, house: house('moon'), planet: 'moon',
      reason: 'The zodiac is also divided into 27 lunar mansions, the nakshatras. The one holding your Moon is your birth star.',
    })
  }

  sign('mercury', 'work', MERCURY, 'Mercury stands for thinking, speech and skill, so its sign is read for how you learn and communicate.')
  sign('venus', 'relationships', VENUS, 'Venus stands for affection and attraction, so its sign is read for how you show love.')

  if (ascendant !== null) {
    const houses = [
      { number: 10, section: 'work', texts: TENTH_SIGN, planets: IN_TENTH, about: 'The 10th house is read for career and public life.' },
      { number: 7, section: 'relationships', texts: SEVENTH_SIGN, planets: IN_SEVENTH, about: 'The 7th house is read for partnership and marriage.' },
    ] as const
    for (const { number, section, texts, planets: occupants, about } of houses) {
      const at = (ascendant + number - 1) % 12
      rules.push({
        id: `house-${number}-sign`, section, text: texts[at], placement: `${SIGNS[at]} in the ${number}th house`, house: number, planet: null,
        reason: `${about} The sign there, counted from your rising sign, colours it.`,
      })
      for (const planet of PLANETS) {
        if (house(planet) !== number) continue
        rules.push({
          id: `house-${number}-${planet}`, section, text: occupants[planet], placement: `${PLANET_NAMES[planet].name} in the ${number}th house`, house: number, planet,
          reason: `${about} A planet placed there is said to shape it directly.`,
        })
      }
    }
  }
  return rules
}

export type Fact = { id: string; text: string }

/** Plain statements of where things are, for questions about the chart itself. */
export function factsFor({ ascendant, planets }: Placements): Fact[] {
  const facts: Fact[] = PLANETS.map((planet) => {
    const { sign } = planets[planet]
    const { name } = PLANET_NAMES[planet]
    if (sign === null) return { id: `fact-${planet}`, text: `${name} changed sign that day, so its sign needs a birth time.` }
    const house = ascendant === null ? '' : `, house ${houseOf(sign, ascendant)}`
    return { id: `fact-${planet}`, text: `${name} is in ${SIGNS[sign]}${house}.` }
  })
  facts.unshift({
    id: 'fact-ascendant',
    text: ascendant === null ? 'The rising sign and houses are unknown because there is no birth time.' : `${SIGNS[ascendant]} is rising.`,
  })
  return facts
}
