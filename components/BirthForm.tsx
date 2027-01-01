'use client'

import { useState, type FormEvent } from 'react'
import { buildChart, type Birth, type BirthError, type Chart, type Place } from '../lib/astro/chart'
import { formatDate, type Language } from '../lib/i18n'
import type { Words } from '../lib/i18n/words'
import { PlacePicker } from './PlacePicker'

export function BirthForm({ language, ui, onChart }: { language: Language; ui: Words['ui']; onChart: (birth: Birth, chart: Chart) => void }) {
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [unknown, setUnknown] = useState(false)
  const [place, setPlace] = useState<Place | null>(null)
  const [error, setError] = useState<BirthError | 'needDate' | 'needTime' | 'needPlace' | null>(null)

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!date) return setError('needDate')
    if (!unknown && !time) return setError('needTime')
    if (!place) return setError('needPlace')
    const birth = { date, time: unknown ? null : time.slice(0, 5), place }
    const result = buildChart(birth)
    if (!result.ok) return setError(result.error)
    setError(null)
    onChart(birth, result.chart)
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="pair">
        <label>
          {ui.date}
          <input type="date" min="1900-01-01" aria-describedby="date-check" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label>
          {ui.time}
          <input type="time" value={unknown ? '' : time} disabled={unknown} onChange={(e) => setTime(e.target.value)} />
        </label>
      </div>
      {/* The browser decides whether its date box shows the day or the month first, so the date is repeated in words. */}
      <p className="small date-check" id="date-check" role="status">
        {date >= '1900' ? <>{ui.yourDate}: <strong>{formatDate(date, language)}</strong> (DD/MM/YYYY: {date.split('-').reverse().join('/')})</> : ui.dateHint}
      </p>
      <label className="check">
        <input type="checkbox" checked={unknown} onChange={(e) => setUnknown(e.target.checked)} />
        {ui.unknownTime}
      </label>
      <PlacePicker ui={ui} onPick={setPlace} />
      {error && <p className="error" role="alert">{error in ui.errors ? ui.errors[error as BirthError] : ui[error as 'needDate']}</p>}
      <button type="submit" className="primary">{ui.draw}</button>
      <p className="small">{ui.onDevice}</p>
    </form>
  )
}
