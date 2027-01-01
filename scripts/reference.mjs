// Makes tests/reference.json from Swiss Ephemeris. Not part of the app: its licence is AGPL.
// To run it again: npm install --no-save swisseph-wasm && node scripts/reference.mjs
import { writeFileSync } from 'node:fs'
import SwissEph from 'swisseph-wasm'

const swe = new SwissEph()
await swe.initSwissEph()
swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0)
const flags = swe.SEFLG_MOSEPH | swe.SEFLG_SIDEREAL
const bodies = { sun: swe.SE_SUN, moon: swe.SE_MOON, mars: swe.SE_MARS, mercury: swe.SE_MERCURY, jupiter: swe.SE_JUPITER, venus: swe.SE_VENUS, saturn: swe.SE_SATURN, rahu: swe.SE_MEAN_NODE }

let seed = 7
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647
const from = Date.UTC(1900, 0, 2), to = Date.UTC(2026, 11, 31)
const rows = []
for (let i = 0; i < 200; i++) {
  const instant = new Date(Math.floor((from + random() * (to - from)) / 60000) * 60000)
  const latitude = Math.round((random() * 124 - 62) * 1000) / 1000
  const longitude = Math.round((random() * 360 - 180) * 1000) / 1000
  const jd = instant.getTime() / 86400000 + 2440587.5
  const row = { instant: instant.toISOString(), latitude, longitude }
  for (const [name, id] of Object.entries(bodies)) row[name] = +swe.calc_ut(jd, id, flags)[0].toFixed(5)
  row.ascendant = +swe.houses_ex(jd, swe.SEFLG_SIDEREAL, latitude, longitude, 'W').ascmc[0].toFixed(5)
  rows.push(row)
}
writeFileSync('tests/reference.json', '[\n' + rows.map((r) => JSON.stringify(r)).join(',\n') + '\n]\n')
console.log(rows[0])
