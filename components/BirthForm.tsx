'use client'

import { useState, type FormEvent } from 'react'
import { buildChart, type Birth, type BirthError, type Chart, type Place } from '../lib/astro/chart'
import { PlacePicker } from './PlacePicker'

const ERRORS: Record<BirthError, string> = {
  invalid_date: 'Enter a real date from 1900 onwards, and a time if you know it.',
  future: 'This date and time haven’t happened yet. Check the year.',
  skipped_time: 'Clocks went forward at this place that day and skipped this time. Check the time, or choose “I don’t know the time”.',
}

export function BirthForm({ onChart }: { onChart: (birth: Birth, chart: Chart) => void }) {
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [unknown, setUnknown] = useState(false)
  const [place, setPlace] = useState<Place | null>(null)
  const [error, setError] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!date) return setError('Enter your birth date.')
    if (!unknown && !time) return setError('Enter your birth time, or choose “I don’t know the time”.')
    if (!place) return setError('Choose your birth place from the list.')
    const birth = { date, time: unknown ? null : time.slice(0, 5), place }
    const result = buildChart(birth)
    if (!result.ok) return setError(ERRORS[result.error])
    setError('')
    onChart(birth, result.chart)
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="pair">
        <label>
          Birth date
          <input type="date" min="1900-01-01" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label>
          Birth time
          <input type="time" value={unknown ? '' : time} disabled={unknown} onChange={(e) => setTime(e.target.value)} />
        </label>
      </div>
      <label className="check">
        <input type="checkbox" checked={unknown} onChange={(e) => setUnknown(e.target.checked)} />
        I don’t know the time
      </label>
      <PlacePicker onPick={setPlace} />
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" className="primary">Draw my chart</button>
      <p className="small">The chart is calculated on this device. Your birth details aren’t sent or saved.</p>
    </form>
  )
}
