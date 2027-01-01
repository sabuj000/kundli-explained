import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { indexCities, searchCities } from '../lib/places'

const index = indexCities(JSON.parse(readFileSync('public/cities.json', 'utf8')))
const first = (query: string) => searchCities(index, query)[0]?.name

test('finds cities by current and older names', () => {
  expect(first('kolk')).toBe('Kolkata, West Bengal, India')
  expect(first('Calcutta')).toBe('Calcutta (Kolkata), West Bengal, India')
  expect(first('bangalore')).toBe('Bangalore (Bengaluru), Karnataka, India')
  expect(first('Malda')).toBe('Malda, West Bengal, India')
  expect(first('মালদা')).toContain('Malda')
  expect(first('मालदा')).toContain('Malda')
  expect(first('पुणे')).toContain('Pune')
  expect(first('Howrah')).toContain('West Bengal')
  for (const name of ['Bombay', 'Madras', 'Prayagraj', 'Kochi', 'Gurugram', 'Vizag', 'Trichy', 'Mysuru', 'Dacca', 'Saigon', 'Rangoon']) expect(first(name), name).toBeTruthy()
})

// Built after Malda, Darjeeling and Dehradun couldn't be found: district towns with their older, newer and common spellings.
test('finds the towns people name in India, Bangladesh and Nepal', () => {
  const missing: string[] = []
  for (const line of readFileSync('tests/town-names.txt', 'utf8').trim().split('\n')) {
    const [area, towns] = line.split(': ')
    for (const town of towns.split(', ')) {
      const found = searchCities(index, town)
      if (!found.some(({ name }) => ['Northeast', 'Other'].includes(area) || name.includes(area))) missing.push(`${town}, ${area}`)
    }
  }
  // The data puts Neemuch in Rajasthan. Its coordinates are right.
  expect(missing).toEqual(['Neemuch, Madhya Pradesh'])
}, 30000)

test('suggests the closest spelling', () => {
  expect(first('Coochbehar')).toBe('Koch Bihār, West Bengal, India')
  expect(first('Chinchwad')).toContain('Pimpri-Chinchwad')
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
