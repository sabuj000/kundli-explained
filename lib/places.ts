import type { Place } from './astro/chart'

/** rows are [name, area, latitude, longitude, time zone], largest town first. Area and zone are indexes. */
export type CityFile = { areas: string[]; zones: string[]; rows: [string, number, number, number, number][] }
type Entry = { key: string; place: Place }

// Names people may have on a birth certificate, and modern names the data doesn't have yet.
const OTHER_NAMES: Record<string, string> = {
  calcutta: 'kolkata', bombay: 'mumbai', madras: 'chennai', bangalore: 'bengaluru', poona: 'pune', benares: 'varanasi', banaras: 'varanasi',
  kashi: 'varanasi', prayagraj: 'allahabad', trivandrum: 'thiruvananthapuram', kochi: 'cochin', calicut: 'kozhikode', baroda: 'vadodara',
  vizag: 'visakhapatnam', mysuru: 'mysore', gurugram: 'gurgaon', howrah: 'haora', pondicherry: 'puducherry', simla: 'shimla', cawnpore: 'kanpur',
  trichy: 'tiruchirappalli', gauhati: 'guwahati', rangoon: 'yangon', dacca: 'dhaka', saigon: 'ho chi minh city', peking: 'beijing',
}

const simplify = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

export function indexCities({ areas, zones, rows }: CityFile): Entry[] {
  return rows.map(([name, area, latitude, longitude, zone]) => ({
    key: simplify(`${name} ${areas[area]}`),
    place: { name: `${name}, ${areas[area]}`, latitude, longitude, timeZone: zones[zone] },
  }))
}

export function searchCities(index: Entry[], query: string, limit = 7): Place[] {
  const typed = simplify(query)
  if (typed.length < 2) return []
  const starts = [typed]
  for (const [other, known] of Object.entries(OTHER_NAMES)) {
    if (other.startsWith(typed) && typed.length >= 4) starts.push(known)
    else if (typed.startsWith(`${other} `)) starts.push(known + typed.slice(other.length))
  }
  return index.filter(({ key }) => starts.some((start) => key.startsWith(start))).slice(0, limit).map(({ place }) => place)
}
