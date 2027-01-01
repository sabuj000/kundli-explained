import { inject, pageview } from '@vercel/analytics'
import type { Language } from './i18n'

// Vercel Web Analytics counts page views on the free plan, but not custom events.
// So a chart and a PDF are each counted as a page of their own. Nothing about the birth or the chart is included.
const live = process.env.NODE_ENV === 'production'

export function countVisit() {
  if (!live) return
  inject({ disableAutoTrack: true })
  pageview({ route: '/', path: '/' })
}

export function count(what: 'chart' | 'pdf', language: Language) {
  if (live) pageview({ route: `/${what}/[language]`, path: `/${what}/${language}` })
}
