import type { Chart } from '../lib/astro/chart'
import { PLANET_NAMES, PLANETS, SIGNS } from '../lib/astro/zodiac'
import type { Highlight } from './App'

/** Shown in place of the chart when the birth time is unknown, because houses can't be drawn. */
export function PlanetTable({ chart, highlight }: { chart: Chart; highlight: Highlight }) {
  return (
    <table className="planets-only">
      <caption>Your planets’ signs that day</caption>
      <tbody>
        {PLANETS.map((planet) => {
          const { sign } = chart.planets[planet]
          const between = chart.between[planet]
          return (
            <tr key={planet} className={highlight?.planet === planet ? 'lit' : undefined}>
              <th scope="row">{PLANET_NAMES[planet].name}</th>
              <td>{sign !== null ? SIGNS[sign] : `${SIGNS[between![0]]} or ${SIGNS[between![1]]}`}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
