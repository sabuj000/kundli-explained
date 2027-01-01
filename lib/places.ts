import type { Place } from './astro/chart'
import { simplify } from './simplify'

/** rows are [name, area, latitude, longitude, time zone, other names], largest town first. Area and zone are indexes. */
export type CityFile = { areas: string[]; zones: string[]; rows: [string, number, number, number, number, string?][] }
type Entry = { names: { name: string; key: string }[]; area: string; areaKey: string; place: Omit<Place, 'name'> }

export function indexCities({ areas, zones, rows }: CityFile): Entry[] {
  const areaKeys = areas.map(simplify)
  return rows.map(([name, area, latitude, longitude, zone, others]) => ({
    names: [name, ...(others?.split('|') ?? [])].map((name) => ({ name, key: simplify(name) })),
    area: areas[area],
    areaKey: areaKeys[area],
    place: { latitude, longitude, timeZone: zones[zone] },
  }))
}

/** True when a can be turned into b with at most `limit` letters added, removed or changed. */
function close(a: string, b: string, limit: number): boolean {
  if (Math.abs(a.length - b.length) > limit) return false
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    if (Math.min(...next) > limit) return false
    row = next
  }
  return row[b.length] <= limit
}

/** For spellings the data doesn't have, such as Coochbehar for Cooch Behar. */
function searchSpellings(index: Entry[], typed: string): Place[] {
  const letters = typed.replace(/ /g, '')
  if (letters.length < 5) return []
  const found: Place[][] = [[], []]
  for (const { names, area, place } of index) {
    const distance = names.some(({ key }) => key[0] === letters[0] && close(letters, key.replace(/ /g, ''), 1))
      ? 0
      : letters.length > 7 && names.some(({ key }) => key[0] === letters[0] && close(letters, key.replace(/ /g, ''), 2)) ? 1 : 2
    if (distance < 2) found[distance].push({ ...place, name: `${names[0].name}, ${area}` })
  }
  return found.flat()
}

/** Finds towns by any of their names. Exact names come first, then main names, then other names, then later words, each with the largest town first. */
export function searchCities(index: Entry[], query: string, limit = 7): Place[] {
  const typed = simplify(query)
  if (typed.length < 2) return []
  const found: Place[][] = [[], [], [], []]
  for (const { names, area, areaKey, place } of index) {
    const exact = names.findIndex(({ key }) => key === typed)
    const match = exact >= 0 ? exact : names.findIndex(({ key }) => key.startsWith(typed) || (typed.startsWith(`${key} `) && `${key} ${areaKey}`.startsWith(typed)))
    const main = names[0].name
    if (match < 0) {
      // A later word of a longer name, such as Chinchwad in Pimpri-Chinchwad.
      if (names.some(({ key }) => key.includes(` ${typed}`))) found[3].push({ ...place, name: `${main}, ${area}` })
      continue
    }
    const name = match ? `${names[match].name} (${main})` : main
    found[exact >= 0 ? 0 : match ? 2 : 1].push({ ...place, name: `${name}, ${area}` })
  }
  const towns = found.flat()
  return (towns.length ? towns : searchSpellings(index, typed)).slice(0, limit)
}
