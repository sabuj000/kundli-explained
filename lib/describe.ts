import type { Birth, Chart } from './astro/chart'
import { formatDate, WORDS, type Language } from './i18n'

// Lines that the page and the PDF share.

export function chartTitle({ ascendant, planets }: Chart, language: Language) {
  const words = WORDS[language]
  const { sign } = planets.moon
  const rising = ascendant === null ? null : words.placement.rising(words.signs[ascendant])
  const moon = sign === null ? null : words.placement.inSign(words.planets.moon.name, words.signs[sign])
  return [rising, moon].filter(Boolean).join(', ') || words.ui.noTimeTitle
}

export const birthLine = ({ date, time, place }: Birth, language: Language) => WORDS[language].ui.born(formatDate(date, language), time, place.name)

export function chartNotes(chart: Chart, language: Language): string[] {
  const { ui, signs } = WORDS[language]
  const { moon } = chart.between
  return [
    chart.ascendant === null && ui.noteNoTime,
    moon && ui.noteMoon(signs[moon[0]], signs[moon[1]]),
    !moon && chart.planets.moon.nakshatra === null && ui.noteStar,
    chart.nearSignChange && ui.noteNear,
    chart.repeatedTime && ui.noteRepeated,
  ].filter((note): note is string => Boolean(note))
}

/** A planet's sign, or both signs when it changed that day and the time is unknown. */
export function signText(chart: Chart, planet: keyof Chart['planets'], language: Language) {
  const { signs, ui } = WORDS[language]
  const { sign } = chart.planets[planet]
  const [from, to] = chart.between[planet] ?? [0, 0]
  return sign !== null ? signs[sign] : ui.or(signs[from], signs[to])
}
