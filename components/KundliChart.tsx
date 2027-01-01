import type { Chart } from '../lib/astro/chart'
import type { Planet } from '../lib/astro/zodiac'
import { housesOf, planetRows, type House } from '../lib/chart-layout'
import type { Words } from '../lib/i18n/words'
import type { Highlight } from './App'

export function KundliChart({ chart, highlight, words }: { chart: Chart | null; highlight: Highlight; words: Words }) {
  const { ui, signs, planets: names } = words
  const houses = housesOf(chart)
  const meanings: Partial<Record<number, string>> = ui.houseMeanings
  const withDegrees = (planet: Planet) => `${names[planet].name}${chart?.degrees ? ` ${Math.floor(chart.degrees[planet] % 30)}°` : ''}`

  return (
    <figure>
      <svg viewBox="-1 -1 102 102" className="kundli" role="img" aria-label={chart ? ui.chartLabel : ui.emptyChart}>
        {houses.map(({ house, points }) => <polygon key={house} points={points.join(' ')} className={highlight?.house === house ? 'house lit' : 'house'} />)}
        {houses.map((each) => {
          const { house, sign, centre, number } = each
          return (
            <g key={house}>
              {sign === null
                ? meanings[house] && <text x={centre[0]} y={centre[1] + 3} className="meaning">{meanings[house]}</text>
                : <text x={number[0]} y={number[1] + 1.2} className="sign-number">{sign + 1}</text>}
              <Planets house={each} names={names} highlight={highlight?.planet ?? null} />
            </g>
          )
        })}
      </svg>
      {chart && (
        <figcaption>
          <p>{ui.chartHelp}</p>
          <details>
            <summary>{ui.listHouses}</summary>
            <ol>
              {houses.map(({ house, sign, planets }) => <li key={house}>{ui.house(house, signs[sign!], planets.map(withDegrees).join(', '))}</li>)}
            </ol>
          </details>
        </figcaption>
      )}
    </figure>
  )
}

function Planets({ house, names, highlight }: { house: House; names: Words['planets']; highlight: Planet | 'ascendant' | null }) {
  const { size, rows } = planetRows(house)
  return rows.map(({ y, planets }) => (
    <text key={y} x={house.centre[0]} y={y} className="planets" style={{ fontSize: size }}>
      {planets.map((planet, i) => (
        <tspan key={planet} className={highlight === planet ? 'lit' : undefined} dx={i ? 1.4 : 0}>{names[planet].short}</tspan>
      ))}
    </text>
  ))
}
