'use client'

import { useState, type FormEvent } from 'react'
import type { Chart } from '../lib/astro/chart'
import { PLANETS } from '../lib/astro/zodiac'
import { WORDS, type Language } from '../lib/i18n'
import type { Words } from '../lib/i18n/words'
import { MAX_QUESTION, type AskReply } from '../lib/ask/types'
import { factsFor, type Rule } from '../lib/reading/rules'

export function Ask({ chart, rules, language, onSource }: { chart: Chart; rules: Rule[]; language: Language; onSource: (id: string) => void }) {
  const words = WORDS[language]
  const { ui } = words
  const [question, setQuestion] = useState('')
  const [asked, setAsked] = useState<{ question: string; reply: AskReply | null } | null>(null)
  const waiting = asked !== null && asked.reply === null

  async function submit(event: FormEvent) {
    event.preventDefault()
    const text = question.trim()
    if (!text || waiting) return
    setAsked({ question: text, reply: null })
    // Birth details and exact degrees stay here. The rules only use the Moon's nakshatra, so send no others.
    const planets = Object.fromEntries(PLANETS.map((p) => [p, { sign: chart.planets[p].sign, nakshatra: p === 'moon' ? chart.planets[p].nakshatra : null }]))
    const placements = { ascendant: chart.ascendant, planets }
    let reply: AskReply
    try {
      const response = await fetch('/api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ question: text, language, placements }) })
      reply = await response.json()
    } catch {
      reply = { status: 'error', code: 'unavailable' }
    }
    setAsked({ question: text, reply })
  }

  return (
    <section className="ask">
      <h2>{ui.ask}</h2>
      <form onSubmit={submit}>
        <label>
          {ui.question}
          <input type="text" maxLength={MAX_QUESTION} value={question} placeholder={ui.questionHint} onChange={(e) => setQuestion(e.target.value)} />
        </label>
        <button type="submit" className="primary" disabled={waiting || !question.trim()}>{waiting ? ui.asking : ui.askButton}</button>
      </form>
      <div aria-live="polite">
        {asked && (
          <div className="answer">
            <p className="asked">{asked.question}</p>
            {asked.reply && <Reply words={words} reply={asked.reply} chart={chart} rules={rules} onSource={onSource} />}
          </div>
        )}
      </div>
      <p className="small">{ui.askNote}</p>
    </section>
  )
}

function Reply({ words, reply, chart, rules, onSource }: { words: Words; reply: AskReply; chart: Chart; rules: Rule[]; onSource: (id: string) => void }) {
  const { ui } = words
  if (reply.status === 'not_covered') return <p>{ui.notCovered}</p>
  if (reply.status === 'blocked') {
    return <p>{ui.blocked} {reply.topic !== 'money' && ui.blockedCare}</p>
  }
  if (reply.status === 'error') {
    return <p>{reply.code === 'busy' ? ui.busy(reply.retryAfter ? Math.ceil(reply.retryAfter / 60) : null) : ui.failed}</p>
  }
  const facts = factsFor(chart, words)
  return reply.sentences.map(({ text, sources }, i) => (
    <p key={i}>
      {text}{' '}
      {sources.map((id) => {
        const rule = rules.find((item) => item.id === id)
        if (rule) return <button key={id} type="button" className="source" onClick={() => onSource(id)}>{rule.placement}</button>
        return <span key={id} className="source">{facts.find((item) => item.id === id)?.text.replace(/[.।]$/, '')}</span>
      })}
    </p>
  ))
}
