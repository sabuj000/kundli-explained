import type { Chart } from '../lib/astro/chart'
import { houseOf, PLANET_NAMES, PLANETS, SIGNS, type Planet } from '../lib/astro/zodiac'
import type { Highlight } from './App'

// North Indian layout: houses stay in place and run anticlockwise from the top diamond.
// Each has an outline, a centre for its planets, and a corner for its sign number.
const HOUSES: { points: string; centre: [number, number]; number: [number, number] }[] = [
  { points: '50,0 25,25 50,50 75,25', centre: [50, 23], number: [50, 45] },
  { points: '0,0 50,0 25,25', centre: [25, 8], number: [25, 21] },
  { points: '0,0 0,50 25,25', centre: [9, 25], number: [21, 25] },
  { points: '0,50 25,25 50,50 25,75', centre: [24, 50], number: [45, 50] },
  { points: '0,50 0,100 25,75', centre: [9, 75], number: [21, 75] },
  { points: '0,100 50,100 25,75', centre: [25, 92], number: [25, 79.5] },
  { points: '50,50 25,75 50,100 75,75', centre: [50, 77], number: [50, 55] },
  { points: '50,100 100,100 75,75', centre: [75, 92], number: [75, 79.5] },
  { points: '100,100 100,50 75,75', centre: [91, 75], number: [79, 75] },
  { points: '50,50 75,25 100,50 75,75', centre: [76, 50], number: [55, 50] },
  { points: '100,50 100,0 75,25', centre: [91, 25], number: [79, 25] },
  { points: '100,0 50,0 75,25', centre: [75, 8], number: [75, 21] },
]
const MEANINGS: Record<number, string> = { 1: 'You', 4: 'Home', 7: 'Partner', 10: 'Work' }
const ordinal = (n: number) => `${n}${['th', 'st', 'nd', 'rd'][n] ?? 'th'}`

export function KundliChart({ chart, highlight }: { chart: Chart | null; highlight: Highlight }) {
  const ascendant = chart?.ascendant ?? null
  const houses = HOUSES.map((shape, i) => {
    const house = i + 1
    const sign = ascendant === null ? null : (ascendant + i) % 12
    const planets = ascendant === null || !chart ? [] : PLANETS.filter((p) => chart.planets[p].sign !== null && houseOf(chart.planets[p].sign!, ascendant) === house)
    return { ...shape, house, sign, planets }
  })
  const lit = highlight?.house ?? null

  return (
    <figure>
      <svg viewBox="-1 -1 102 102" className="kundli" role="img" aria-label={chart ? 'North Indian birth chart. The same details are listed below it.' : 'An empty North Indian birth chart'}>
        {houses.map(({ house, points }) => <polygon key={house} points={points} className={lit === house ? 'house lit' : 'house'} />)}
        {houses.map(({ house, sign, planets, centre, number }) => (
          <g key={house}>
            {sign === null
              ? MEANINGS[house] && <text x={centre[0]} y={centre[1] + 3} className="meaning">{MEANINGS[house]}</text>
              : <text x={number[0]} y={number[1] + 1.2} className="sign-number">{sign + 1}</text>}
            <Planets planets={planets} centre={centre} narrow={![1, 4, 7, 10].includes(house)} highlight={highlight?.planet ?? null} />
          </g>
        ))}
      </svg>
      {chart && ascendant !== null && (
        <figcaption>
          <p>Each box is a house, or area of life. The 1st is the top diamond, and they run anticlockwise. Small numbers are signs, from 1 for Aries to 12 for Pisces.</p>
          <details>
            <summary>List every house</summary>
            <ol>
              {houses.map(({ house, sign, planets }) => (
                <li key={house}>{ordinal(house)} house, {SIGNS[sign!]}{planets.length ? `: ${planets.map((p) => describe(chart, p)).join(', ')}` : ''}</li>
              ))}
            </ol>
          </details>
        </figcaption>
      )}
    </figure>
  )
}

function describe(chart: Chart, planet: Planet) {
  const degrees = chart.degrees ? ` ${Math.floor(chart.degrees[planet] % 30)}°` : ''
  return `${PLANET_NAMES[planet].name}${degrees}`
}

/** Lays planets out in short rows so a crowded house stays readable. */
function Planets({ planets, centre, narrow, highlight }: { planets: Planet[]; centre: [number, number]; narrow: boolean; highlight: Planet | 'ascendant' | null }) {
  if (!planets.length) return null
  const horizontal = centre[0] > 15 && centre[0] < 85
  const perRow = !narrow ? 3 : horizontal ? 5 : 2
  const rows: Planet[][] = []
  for (let i = 0; i < planets.length; i += perRow) rows.push(planets.slice(i, i + perRow))
  const size = planets.length > 4 ? 4 : 5
  return rows.map((row, r) => (
    <text key={r} x={centre[0]} y={centre[1] + 1.6 + (r - (rows.length - 1) / 2) * (size + 0.6)} className="planets" style={{ fontSize: size }}>
      {row.map((planet, i) => (
        <tspan key={planet} className={highlight === planet ? 'lit' : undefined} dx={i ? 1.4 : 0}>{PLANET_NAMES[planet].short}</tspan>
      ))}
    </text>
  ))
}
