'use client'

import { useState } from 'react'
import type { Birth, Chart } from '../lib/astro/chart'
import { count } from '../lib/count'
import { WORDS, type Language } from '../lib/i18n'

export function Download({ birth, chart, language }: { birth: Birth; chart: Chart; language: Language }) {
  const { ui } = WORDS[language]
  const [state, setState] = useState<'ready' | 'working' | 'done' | 'failed'>('ready')

  async function download() {
    setState('working')
    try {
      const { makePdf, save } = await import('../lib/pdf/draw')
      save(await makePdf(birth, chart, language), `kundli-${birth.date}.pdf`)
      count('pdf', language)
      setState('done')
    } catch {
      setState('failed')
    }
  }

  return (
    <div className="download">
      <button type="button" className="primary" disabled={state === 'working'} onClick={download}>{state === 'working' ? ui.downloading : ui.download}</button>
      <p className="small" role="status">{state === 'done' ? ui.downloaded : state === 'failed' ? ui.downloadFailed : ui.downloadNote}</p>
    </div>
  )
}
