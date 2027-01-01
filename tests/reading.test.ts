import { expect, test } from 'vitest'
import type { Placements } from '../lib/astro/chart'
import { PLANETS } from '../lib/astro/zodiac'
import { blockedTopic } from '../lib/ask/topics'
import { factsFor, rulesFor } from '../lib/reading/rules'
import * as texts from '../lib/reading/texts'

const placements = (ascendant: number | null, sign: number | null, nakshatra: number | null = sign): Placements => ({
  ascendant, planets: Object.fromEntries(PLANETS.map((planet) => [planet, { sign, nakshatra }])) as Placements['planets'],
})

test('has text for every possible placement', () => {
  expect(texts.NAKSHATRA).toHaveLength(27)
  for (const list of [texts.RISING, texts.MOON, texts.MERCURY, texts.VENUS, texts.TENTH_SIGN, texts.SEVENTH_SIGN]) {
    expect(list).toHaveLength(12)
    expect(new Set(list).size).toBe(12)
  }
  for (let ascendant = 0; ascendant < 12; ascendant++) {
    for (let sign = 0; sign < 12; sign++) {
      const rules = rulesFor(placements(ascendant, sign))
      for (const rule of rules) expect(rule.text && rule.placement && rule.reason).toBeTruthy()
      expect(new Set(rules.map(({ id }) => id)).size).toBe(rules.length)
    }
  }
})

test('puts planets in the right houses', () => {
  const ids = rulesFor(placements(0, 9)).map(({ id }) => id) // Aries rising, everything in Capricorn
  expect(ids).toContain('house-10-saturn')
  expect(ids).not.toContain('house-7-saturn')
  expect(rulesFor(placements(1, 7)).find(({ id }) => id === 'house-7-mars')?.placement).toBe('Mars in the 7th house')
  expect(rulesFor(placements(1, 7)).find(({ id }) => id === 'house-7-sign')?.placement).toBe('Scorpio in the 7th house')
})

test('without a birth time, makes no claim about houses or the rising sign', () => {
  const rules = rulesFor(placements(null, 3))
  expect(rules.map(({ id }) => id)).toEqual(['moon-sign', 'moon-nakshatra', 'mercury-sign', 'venus-sign'])
  for (const rule of rules) expect(rule.house).toBeNull()
  expect(rulesFor(placements(null, null))).toEqual([])
  expect(factsFor(placements(null, null))[0].text).toContain('no birth time')
})

test('no rule mentions health, money or death', () => {
  for (const text of Object.values(texts).flatMap((value) => Object.values(value))) expect(blockedTopic(text), text).toBeNull()
})

test('spots blocked topics without mistaking the sign Cancer for the illness', () => {
  expect(blockedTopic('Will I be rich?')).toBe('money')
  expect(blockedTopic('When will I die?')).toBe('death')
  expect(blockedTopic('Do I have cancer?')).toBe('health')
  expect(blockedTopic('Will I get breast cancer?')).toBe('health')
  for (const fine of ['What does my Moon in Cancer mean?', 'I have Cancer rising, what is that?', 'I have a Cancer Moon', 'What work suits me?', 'Does Cancer suit Scorpio?', 'Am I still learning?']) expect(blockedTopic(fine), fine).toBeNull()
})
