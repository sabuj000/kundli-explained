// Makes public/cities.json from GeoNames data (CC BY 4.0). It reads cities1000.json from the Python package geonamescache:
//   pip download --no-deps geonamescache==3.0.2 && unzip geonamescache-*.whl
//   npm run cities -- geonamescache/data/cities1000.json
// Needs Node.js 22.18 or later, because it imports a TypeScript file.
import { readFileSync, writeFileSync } from 'node:fs'
import { MORE_NAMES, MORE_TOWNS } from './extra-places.mjs'
import { simplify } from '../lib/simplify.ts'

const INDIAN_STATES = {
  '01': 'Andaman and Nicobar', '02': 'Andhra Pradesh', '03': 'Assam', '05': 'Chandigarh', '06': 'Dadra and Nagar Haveli', '07': 'Delhi',
  '09': 'Gujarat', 10: 'Haryana', 11: 'Himachal Pradesh', 12: 'Jammu and Kashmir', 13: 'Kerala', 14: 'Lakshadweep', 16: 'Maharashtra',
  17: 'Manipur', 18: 'Meghalaya', 19: 'Karnataka', 20: 'Nagaland', 21: 'Odisha', 22: 'Puducherry', 23: 'Punjab', 24: 'Rajasthan',
  25: 'Tamil Nadu', 26: 'Tripura', 28: 'West Bengal', 29: 'Sikkim', 30: 'Arunachal Pradesh', 31: 'Mizoram', 32: 'Daman and Diu',
  33: 'Goa', 34: 'Bihar', 35: 'Madhya Pradesh', 36: 'Uttar Pradesh', 37: 'Chhattisgarh', 38: 'Jharkhand', 39: 'Uttarakhand', 40: 'Telangana', 41: 'Ladakh',
}
// Every town of 1,000 people or more here, and of 15,000 or more elsewhere.
const DETAILED = ['IN', 'BD', 'NP', 'PK', 'LK']
const countries = new Intl.DisplayNames(['en'], { type: 'region' })
const area = (city) => {
  if (city.countrycode === 'IN') return [INDIAN_STATES[city.admin1code], 'India'].filter(Boolean).join(', ')
  return (city.countrycode === 'US' ? `${city.admin1code}, ` : '') + countries.of(city.countrycode)
}

// Keeps names in English letters, Devanagari and Bengali. Leaves out airport codes and letter-by-letter copies of other scripts.
const readable = (name) => /^\p{Lu}[\p{Script=Latin}\p{M} .'’-]*\p{Ll}[\p{Script=Latin}\p{M} .'’-]*$/u.test(name) || /^[\p{Script=Devanagari}\p{Script=Bengali}\p{M}\u200c\u200d .-]+$/u.test(name)
function otherNames(city) {
  const detailed = DETAILED.includes(city.countrycode)
  if (!detailed && city.population < 100000) return []
  const seen = new Set([simplify(city.name)])
  return city.alternatenames.filter((name) => {
    const key = simplify(name)
    if (key.length < 2 || seen.has(key) || !readable(name) || (!detailed && !/\p{Script=Latin}/u.test(name))) return false
    return seen.add(key)
  })
}

const areas = [], zones = []
const index = (list, value) => (list.includes(value) ? list.indexOf(value) : list.push(value) - 1)
const rows = Object.values(JSON.parse(readFileSync(process.argv[2], 'utf8')))
  .filter((city) => city.population >= 15000 || DETAILED.includes(city.countrycode))
  .sort((a, b) => b.population - a.population)
  .map((city) => {
    const row = [city.name, index(areas, area(city)), +city.latitude.toFixed(2), +city.longitude.toFixed(2), index(zones, city.timezone)]
    const others = otherNames(city)
    return others.length ? [...row, others.join('|')] : row
  })
for (const [place, names] of Object.entries(MORE_NAMES)) {
  const row = rows.find((row) => `${row[0]}, ${areas[row[1]]}` === place)
  if (!row) throw new Error(`${place} isn't in the data`)
  row[5] = [row[5], ...names].filter(Boolean).join('|')
}
for (const [name, where, latitude, longitude, zone, others] of MORE_TOWNS) rows.push([name, index(areas, where), latitude, longitude, index(zones, zone), others])
writeFileSync('public/cities.json', JSON.stringify({ areas, zones, rows }))
console.log(rows.length, 'places')
