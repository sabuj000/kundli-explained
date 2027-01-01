'use client'

import { useEffect, useRef, useState } from 'react'
import type { Birth, Chart } from '../lib/astro/chart'
import type { Planet } from '../lib/astro/zodiac'
import { count, countVisit } from '../lib/count'
import { birthLine, chartNotes, chartTitle } from '../lib/describe'
import { WORDS, type Language } from '../lib/i18n'
import { rulesFor } from '../lib/reading/rules'
import { Ask } from './Ask'
import { BirthForm } from './BirthForm'
import { Download } from './Download'
import { KundliChart } from './KundliChart'
import { Languages } from './Languages'
import { PlanetTable } from './PlanetTable'
import { Reading } from './Reading'

export type Highlight = { house: number | null; planet: Planet | 'ascendant' | null } | null

const YEAR = 365 * 24 * 60 * 60

export function App({ canAsk, initialLanguage }: { canAsk: boolean; initialLanguage: Language }) {
  const [language, setLanguage] = useState(initialLanguage)
  const [result, setResult] = useState<{ birth: Birth; chart: Chart } | null>(null)
  const [openRule, setOpenRule] = useState<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(countVisit, [])
  useEffect(() => { document.documentElement.lang = language }, [language])

  const words = WORDS[language]
  const { ui } = words
  const rules = result ? rulesFor(result.chart, words) : []
  const open = rules.find(({ id }) => id === openRule)
  const highlight: Highlight = open ? { house: open.house, planet: open.planet } : null
  const notes = result ? chartNotes(result.chart, language) : []

  function changeLanguage(next: Language) {
    setLanguage(next)
    document.cookie = `language=${next}; path=/; max-age=${YEAR}; samesite=lax`
  }

  function show(birth: Birth, chart: Chart) {
    setResult({ birth, chart })
    setOpenRule(null)
    count('chart', language)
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
    <main lang={language} className={result ? 'page has-chart' : 'page'}>
      <section className="board" aria-label={ui.boardLabel}>
        {result?.chart.ascendant === null ? (
          <PlanetTable chart={result.chart} highlight={highlight} language={language} />
        ) : (
          <KundliChart chart={result?.chart ?? null} highlight={highlight} words={words} />
        )}
      </section>

      <div className="words">
        <Languages language={language} onChange={changeLanguage} />
        {!result ? (
          <>
            <h1>{ui.headline}</h1>
            <p className="lead">{ui.intro}</p>
            <BirthForm language={language} ui={ui} onChart={show} />
          </>
        ) : (
          <>
            <h1 ref={heading} tabIndex={-1}>{chartTitle(result.chart, language)}</h1>
            <p className="lead">
              {birthLine(result.birth, language)}{' '}
              <button type="button" className="text-button" onClick={() => setResult(null)}>{ui.startAgain}</button>
            </p>
            {notes.length > 0 && <ul className="notes">{notes.map((note) => <li key={note}>{note}</li>)}</ul>}
            <Download key={language} birth={result.birth} chart={result.chart} language={language} />
            <Reading ui={ui} rules={rules} openRule={openRule} onToggle={(id) => setOpenRule(id === openRule ? null : id)} />
            {canAsk && <Ask key={`${language}${result.birth.date}${result.birth.time}${result.birth.place.name}`} chart={result.chart} rules={rules} language={language} onSource={openSource} />}
          </>
        )}
        <footer>
          <p>{ui.disclaimer}</p>
          <p>{ui.settings} {ui.placeData} <a href="https://www.geonames.org">GeoNames</a>, CC BY 4.0.</p>
          <p>{ui.counting}</p>
        </footer>
      </div>
    </main>
  )
}
