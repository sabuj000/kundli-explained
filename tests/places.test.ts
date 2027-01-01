import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { indexCities, searchCities } from '../lib/places'

const index = indexCities(JSON.parse(readFileSync('public/cities.json', 'utf8')))
const first = (query: string) => searchCities(index, query)[0]?.name

test('finds cities by current and older names', () => {
  expect(first('kolk')).toBe('Kolkata, West Bengal, India')
  expect(first('Calcutta')).toBe('Kolkata, West Bengal, India')
  expect(first('bangalore')).toBe('Bengaluru, Karnataka, India')
  expect(first('Howrah')).toContain('West Bengal')
  for (const name of ['Bombay', 'Madras', 'Prayagraj', 'Kochi', 'Gurugram', 'Vizag', 'Trichy', 'Mysuru', 'Dacca', 'Saigon', 'Rangoon']) expect(first(name), name).toBeTruthy()
})

test('ignores accents and narrows by area', () => {
  expect(first('durgapur west')).toContain('West Bengal')
  expect(first('Sao Paulo')).toContain('Brazil')
  expect(first('Hyderabad pakistan')).toContain('Pakistan')
  expect(searchCities(index, 'x')).toEqual([])
  expect(searchCities(index, 'zzzzzz')).toEqual([])
})

test('every place has a time zone this runtime knows', () => {
  for (const zone of new Set(index.map(({ place }) => place.timeZone))) expect(() => new Intl.DateTimeFormat('en', { timeZone: zone })).not.toThrow()
})
