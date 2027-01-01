'use client'

import { useRef, useState } from 'react'
import type { Birth, Chart } from '../lib/astro/chart'
import { SIGNS, type Planet } from '../lib/astro/zodiac'
import { rulesFor } from '../lib/reading/rules'
import { Ask } from './Ask'
import { BirthForm } from './BirthForm'
import { KundliChart } from './KundliChart'
import { PlanetTable } from './PlanetTable'
import { Reading } from './Reading'

export type Highlight = { house: number | null; planet: Planet | 'ascendant' | null } | null

export function App({ canAsk }: { canAsk: boolean }) {
  const [result, setResult] = useState<{ birth: Birth; chart: Chart } | null>(null)
  const [openRule, setOpenRule] = useState<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  const rules = result ? rulesFor(result.chart) : []
  const open = rules.find(({ id }) => id === openRule)
  const highlight: Highlight = open ? { house: open.house, planet: open.planet } : null

  function show(birth: Birth, chart: Chart) {
    setResult({ birth, chart })
    setOpenRule(null)
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true })
      window.scrollTo(0, 0) // on a phone the chart is above the heading
    })
  }

  function openSource(id: string) {
    setOpenRule(id)
    requestAnimationFrame(() => document.getElementById(`rule-${id}`)?.scrollIntoView({ block: 'center' }))
  }

  return (
    <main className={result ? 'page has-chart' : 'page'}>
      <section className="board" aria-label="Birth chart">
        {result?.chart.ascendant === null ? (
          <PlanetTable chart={result.chart} highlight={highlight} />
        ) : (
          <KundliChart chart={result?.chart ?? null} highlight={highlight} />
        )}
      </section>

      <div className="words">
        {!result ? (
          <>
            <h1>Your kundli, with the reasons left in</h1>
            <p className="lead">Enter your birth details to see your Vedic birth chart. Every line of the reading shows which part of the chart it comes from.</p>
            <BirthForm onChart={show} />
          </>
        ) : (
          <>
            <h1 ref={heading} tabIndex={-1}>{title(result.chart)}</h1>
            <p className="lead">
              {describeBirth(result.birth)}{' '}
              <button type="button" className="text-button" onClick={() => setResult(null)}>Start again</button>
            </p>
            <Notes chart={result.chart} />
            <Reading rules={rules} openRule={openRule} onToggle={(id) => setOpenRule(id === openRule ? null : id)} />
            {canAsk && <Ask key={`${result.birth.date}${result.birth.time}${result.birth.place.name}`} chart={result.chart} rules={rules} onSource={openSource} />}
          </>
        )}
        <footer>
          <p>Astrology is a tradition for reflection, not a science. Please don’t use it for health, money or legal decisions.</p>
          <p>Charts use the Lahiri ayanamsa and whole-sign houses. Place data from <a href="https://www.geonames.org">GeoNames</a>, CC BY 4.0.</p>
        </footer>
      </div>
    </main>
  )
}

function title({ ascendant, planets }: Chart) {
  const moon = planets.moon.sign === null ? null : `Moon in ${SIGNS[planets.moon.sign]}`
  const rising = ascendant === null ? null : `${SIGNS[ascendant]} rising`
  return [rising, moon].filter(Boolean).join(', ') || 'Your chart, without a birth time'
}

function describeBirth({ date, time, place }: Birth) {
  const [year, month, day] = date.split('-').map(Number)
  const text = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(Date.UTC(year, month - 1, day))
  return time ? `Born ${text} at ${time} in ${place.name}.` : `Born ${text} in ${place.name}. Time unknown.`
}

function Notes({ chart }: { chart: Chart }) {
  const moon = chart.between.moon
  const notes = [
    chart.ascendant === null && 'Without a birth time there is no rising sign and there are no houses, so this reading is shorter.',
    moon && `The Moon moved from ${SIGNS[moon[0]]} to ${SIGNS[moon[1]]} that day, so your Moon sign is left out.`,
    !moon && chart.planets.moon.nakshatra === null && 'The Moon changed nakshatra that day, so your birth star is left out.',
    chart.nearSignChange && 'The rising sign changed within five minutes of this birth time. If the time is approximate, try a few minutes either side.',
    chart.repeatedTime && 'Clocks went back that day, so this time happened twice. This chart uses the first one.',
  ].filter((note): note is string => Boolean(note))
  return notes.length ? <ul className="notes">{notes.map((note) => <li key={note}>{note}</li>)}</ul> : null
}
