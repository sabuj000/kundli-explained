import { expect, test } from 'vitest'
import { buildChart, type Place } from '../lib/astro/chart'
import { localToInstants } from '../lib/astro/local-time'
import { ascendantLongitude, planetLongitudes } from '../lib/astro/positions'
import { houseOf, PLANETS, SIGNS } from '../lib/astro/zodiac'
import reference from './reference.json'

const kolkata: Place = { name: 'Kolkata', latitude: 22.56, longitude: 88.36, timeZone: 'Asia/Kolkata' }
const london: Place = { name: 'London', latitude: 51.5, longitude: -0.12, timeZone: 'Europe/London' }
const now = new Date('2027-01-01T00:00:00Z')
const apart = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180)

test('matches Swiss Ephemeris to 0.01 degrees on 200 random charts', () => {
  const worst: Record<string, number> = {}
  for (const row of reference) {
    const ours = { ...planetLongitudes(new Date(row.instant)), ascendant: ascendantLongitude(new Date(row.instant), row.latitude, row.longitude) }
    for (const key of ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ascendant'] as const) {
      worst[key] = Math.max(worst[key] ?? 0, apart(ours[key], row[key]))
    }
  }
  console.log('largest difference in degrees', worst)
  for (const [key, value] of Object.entries(worst)) expect(value, key).toBeLessThan(0.01)
})

test('uses the clocks of the time and place', () => {
  const at = (year: number, zone: string, month = 7) => localToInstants({ year, month, day: 1, hour: 12, minute: 0 }, zone).map((d) => d.toISOString())
  expect(at(1990, 'Asia/Kolkata')).toEqual(['1990-07-01T06:30:00.000Z'])
  expect(at(1943, 'Asia/Kolkata')).toEqual(['1943-07-01T05:30:00.000Z']) // wartime clocks were an hour ahead
  expect(at(1990, 'Europe/London')).toEqual(['1990-07-01T11:00:00.000Z'])
  expect(at(1990, 'Europe/London', 1)).toEqual(['1990-01-01T12:00:00.000Z'])
})

test('reports skipped and repeated times', () => {
  expect(buildChart({ date: '2021-03-28', time: '01:30', place: london }, now)).toEqual({ ok: false, error: 'skipped_time' })
  const repeated = buildChart({ date: '2021-10-31', time: '01:30', place: london }, now)
  expect(repeated.ok && repeated.chart.repeatedTime).toBe(true)
})

test('rejects impossible and future dates', () => {
  for (const date of ['2021-02-30', '1899-12-31', 'x', '']) expect(buildChart({ date, time: '10:00', place: kolkata }, now)).toEqual({ ok: false, error: 'invalid_date' })
  expect(buildChart({ date: '2027-01-02', time: '10:00', place: kolkata }, now)).toEqual({ ok: false, error: 'future' })
  expect(buildChart({ date: '2027-01-02', time: null, place: kolkata }, now)).toEqual({ ok: false, error: 'future' })
})

test('without a time, keeps only what was true all day', () => {
  let moonChanged = 0
  for (let day = 1; day <= 30; day++) {
    const date = `1990-06-${String(day).padStart(2, '0')}`
    const result = buildChart({ date, time: null, place: kolkata }, now)
    if (!result.ok) throw new Error(result.error)
    const { chart } = result
    expect(chart.ascendant).toBeNull()
    expect(chart.degrees).toBeNull()
    if (chart.planets.moon.sign === null) {
      moonChanged++
      expect(chart.between.moon).toHaveLength(2)
    }
    for (const time of ['00:00', '06:10', '12:00', '23:59']) {
      const timed = buildChart({ date, time, place: kolkata }, now)
      if (!timed.ok) throw new Error(timed.error)
      for (const planet of PLANETS) {
        const { sign, nakshatra } = chart.planets[planet]
        if (sign !== null) expect(timed.chart.planets[planet].sign).toBe(sign)
        if (nakshatra !== null) expect(timed.chart.planets[planet].nakshatra).toBe(nakshatra)
      }
    }
  }
  expect(moonChanged).toBeGreaterThan(8)
})

test('counts houses from the rising sign', () => {
  expect(houseOf(SIGNS.indexOf('Aries'), SIGNS.indexOf('Aries'))).toBe(1)
  expect(houseOf(SIGNS.indexOf('Aries'), SIGNS.indexOf('Taurus'))).toBe(12)
  expect(houseOf(SIGNS.indexOf('Scorpio'), SIGNS.indexOf('Taurus'))).toBe(7)
})
