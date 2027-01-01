import { localToInstants } from './local-time'
import { ascendantLongitude, planetLongitudes } from './positions'
import { nakshatraOf, PLANETS, signOf, type Planet } from './zodiac'

export type Place = { name: string; latitude: number; longitude: number; timeZone: string }
/** date is YYYY-MM-DD and time is HH:MM, both as shown on clocks at the birth place. */
export type Birth = { date: string; time: string | null; place: Place }

/** What is known about one planet. A null means it changed during the day and the birth time is unknown. */
export type PlanetPlacement = { sign: number | null; nakshatra: number | null }
/** The only chart data that is sent to the server. */
export type Placements = { ascendant: number | null; planets: Record<Planet, PlanetPlacement> }
export type Chart = Placements & {
  /** Degrees along the sidereal zodiac. Only known with a birth time. */
  degrees: (Record<Planet, number> & { ascendant: number }) | null
  /** Signs a planet passed through that day, for planets whose sign is null. */
  between: Partial<Record<Planet, [number, number]>>
  /** The rising sign would differ with a birth time a few minutes earlier or later. */
  nearSignChange: boolean
  repeatedTime: boolean
}

export type BirthError = 'invalid_date' | 'future' | 'skipped_time'
export type ChartResult = { ok: true; chart: Chart } | { ok: false; error: BirthError }

const EARLIEST_YEAR = 1900

function parseDate(date: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  if (!match) return null
  const [year, month, day] = match.slice(1).map(Number)
  const check = new Date(Date.UTC(year, month - 1, day))
  return year >= EARLIEST_YEAR && check.getUTCMonth() === month - 1 && check.getUTCDate() === day ? { year, month, day } : null
}

export function buildChart(birth: Birth, now = new Date()): ChartResult {
  const date = parseDate(birth.date)
  if (!date) return { ok: false, error: 'invalid_date' }
  return birth.time === null ? withoutTime(date, birth.place, now) : withTime(date, birth.time, birth.place, now)
}

type Day = { year: number; month: number; day: number }

function withTime(date: Day, clock: string, place: Place, now: Date): ChartResult {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(clock)
  if (!match) return { ok: false, error: 'invalid_date' }
  const instants = localToInstants({ ...date, hour: Number(match[1]), minute: Number(match[2]) }, place.timeZone)
  if (instants.length === 0) return { ok: false, error: 'skipped_time' }
  const instant = instants[0]
  if (instant > now) return { ok: false, error: 'future' }
  const longitudes = planetLongitudes(instant)
  const rising = (minutes: number) => ascendantLongitude(new Date(instant.getTime() + minutes * 60_000), place.latitude, place.longitude)
  const ascendant = rising(0)
  const planets = Object.fromEntries(
    PLANETS.map((planet) => [planet, { sign: signOf(longitudes[planet]), nakshatra: nakshatraOf(longitudes[planet]) }]),
  ) as Record<Planet, PlanetPlacement>
  return {
    ok: true,
    chart: {
      ascendant: signOf(ascendant), planets, degrees: { ...longitudes, ascendant }, between: {},
      nearSignChange: signOf(rising(-5)) !== signOf(ascendant) || signOf(rising(5)) !== signOf(ascendant),
      repeatedTime: instants.length > 1,
    },
  }
}

/** First instant of a local day, allowing for zones that change clocks at midnight. */
function startOfDay(date: Day, timeZone: string): Date {
  for (let minute = 0; minute <= 180; minute += 15) {
    const [instant] = localToInstants({ ...date, hour: Math.floor(minute / 60), minute: minute % 60 }, timeZone)
    if (instant) return instant
  }
  return new Date(Date.UTC(date.year, date.month - 1, date.day))
}

function withoutTime(date: Day, place: Place, now: Date): ChartResult {
  const start = startOfDay(date, place.timeZone)
  if (start > now) return { ok: false, error: 'future' }
  const next = new Date(Date.UTC(date.year, date.month - 1, date.day + 1))
  const end = startOfDay({ year: next.getUTCFullYear(), month: next.getUTCMonth() + 1, day: next.getUTCDate() }, place.timeZone)
  const [from, to] = [planetLongitudes(start), planetLongitudes(end)]
  const between: Chart['between'] = {}
  const planets = Object.fromEntries(
    PLANETS.map((planet) => {
      const signs: [number, number] = [signOf(from[planet]), signOf(to[planet])]
      if (signs[0] !== signs[1]) between[planet] = signs
      const stars = [nakshatraOf(from[planet]), nakshatraOf(to[planet])]
      return [planet, { sign: signs[0] === signs[1] ? signs[0] : null, nakshatra: stars[0] === stars[1] ? stars[0] : null }]
    }),
  ) as Record<Planet, PlanetPlacement>
  return { ok: true, chart: { ascendant: null, planets, degrees: null, between, nearSignChange: false, repeatedTime: false } }
}
