import type { Chart } from '../lib/astro/chart'
import { PLANETS } from '../lib/astro/zodiac'
import { signText } from '../lib/describe'
import { WORDS, type Language } from '../lib/i18n'
import type { Highlight } from './App'

/** Shown in place of the chart when the birth time is unknown, because houses can't be drawn. */
export function PlanetTable({ chart, highlight, language }: { chart: Chart; highlight: Highlight; language: Language }) {
  const { ui, planets } = WORDS[language]
  return (
    <table className="planets-only">
      <caption>{ui.signsThatDay}</caption>
      <tbody>
        {PLANETS.map((planet) => (
          <tr key={planet} className={highlight?.planet === planet ? 'lit' : undefined}>
            <th scope="row">{planets[planet].name}</th>
            <td>{signText(chart, planet, language)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
