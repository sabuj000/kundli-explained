'use client'

import { useState, type FormEvent } from 'react'
import type { Chart } from '../lib/astro/chart'
import { PLANETS } from '../lib/astro/zodiac'
import { MAX_QUESTION, type AskReply } from '../lib/ask/types'
import { factsFor, type Rule } from '../lib/reading/rules'

export function Ask({ chart, rules, onSource }: { chart: Chart; rules: Rule[]; onSource: (id: string) => void }) {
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
      const response = await fetch('/api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ question: text, placements }) })
      reply = await response.json()
    } catch {
      reply = { status: 'error', code: 'unavailable' }
    }
    setAsked({ question: text, reply })
  }

  return (
    <section className="ask">
      <h2>Ask about your chart</h2>
      <form onSubmit={submit}>
        <label>
          Your question
          <input type="text" maxLength={MAX_QUESTION} value={question} placeholder="What does my chart say about teamwork?" onChange={(e) => setQuestion(e.target.value)} />
        </label>
        <button type="submit" className="primary" disabled={waiting || !question.trim()}>{waiting ? 'Reading your chart' : 'Ask'}</button>
      </form>
      <div aria-live="polite">
        {asked && (
          <div className="answer">
            <p className="asked">{asked.question}</p>
            {asked.reply && <Reply reply={asked.reply} chart={chart} rules={rules} onSource={onSource} />}
          </div>
        )}
      </div>
      <p className="small">AI writes these answers from your chart and our written rules, and can get things wrong. Your question, your planets’ signs and your birth star go to an AI service called Groq. Your birth date, time and place don’t, though someone could estimate a birth date from the signs.</p>
    </section>
  )
}

function Reply({ reply, chart, rules, onSource }: { reply: AskReply; chart: Chart; rules: Rule[]; onSource: (id: string) => void }) {
  if (reply.status === 'not_covered') return <p>Your chart and our rules don’t cover that. Try asking about your personality, work style, relationships or a planet’s position.</p>
  if (reply.status === 'blocked') {
    return <p>This app doesn’t answer questions about health, money or death. {(reply.topic !== 'money') && 'If something is worrying you, please talk to a doctor or someone you trust.'}</p>
  }
  if (reply.status === 'error') {
    const wait = reply.retryAfter ? `in about ${Math.ceil(reply.retryAfter / 60)} min` : 'in a minute'
    return <p>{reply.code === 'busy' ? `The free question limit is used up for now. Try again ${wait}.` : 'The answer didn’t come through. Try again in a minute.'}</p>
  }
  const facts = factsFor(chart)
  return reply.sentences.map(({ text, sources }, i) => (
    <p key={i}>
      {text}{' '}
      {sources.map((id) => {
        const rule = rules.find((item) => item.id === id)
        if (rule) return <button key={id} type="button" className="source" onClick={() => onSource(id)}>{rule.placement}</button>
        return <span key={id} className="source">{facts.find((item) => item.id === id)?.text.replace(/\.$/, '')}</span>
      })}
    </p>
  ))
}
