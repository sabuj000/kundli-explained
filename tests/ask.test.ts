import { expect, test, vi } from 'vitest'
import { ask, parseRequest } from '../lib/ask/ask'
import { parseDraft, ProviderError, type Draft } from '../lib/ask/provider'
import { secondsToWait } from '../lib/ask/visitor-limit'
import { PLANETS } from '../lib/astro/zodiac'

// Taurus rising, every planet in Scorpio.
const placements = { ascendant: 1, planets: Object.fromEntries(PLANETS.map((planet) => [planet, { sign: 7, nakshatra: 16 }])) }
const body = (question: string, extra = {}) => JSON.stringify({ question, placements, ...extra })
const model = (draft: Draft) => vi.fn(async (_system: string, _question: string) => draft)
const answered = (text: string, ...sources: string[]): Draft => ({ status: 'answered', sentences: [{ text, sources }] })

test('returns an answer whose sources are in the chart', async () => {
  const fake = model(answered('Your Moon in Scorpio suggests strong feelings.', 'moon-sign', 'made-up'))
  expect(await ask(body('What is my Moon like?'), fake)).toEqual({
    status: 'answered', sentences: [{ text: 'Your Moon in Scorpio suggests strong feelings.', sources: ['moon-sign'] }],
  })
  expect(fake.mock.calls[0][0]).toContain('[house-7-mars] (relationships) Mars in the 7th house.')
})

test('hides an answer with no real source or the wrong placement', async () => {
  for (const draft of [answered('You are lucky.'), answered('You are lucky.', 'made-up'), answered('Your Moon in Leo is proud.', 'moon-sign'), answered('', 'moon-sign'), { status: 'answered', sentences: [] } as Draft]) {
    expect(await ask(body('Tell me'), model(draft))).toEqual({ status: 'not_covered' })
  }
})

test('blocks topics in the question before asking, and in the reply after', async () => {
  const fake = model(answered('x', 'moon-sign'))
  expect(await ask(body('When will I die?'), fake)).toEqual({ status: 'blocked', topic: 'death' })
  expect(fake).not.toHaveBeenCalled()
  expect(await ask(body('What about Venus?'), model(answered('You will be rich.', 'venus-sign')))).toEqual({ status: 'blocked', topic: 'money' })
  expect(await ask(body('kab marunga?'), model({ status: 'blocked_topic', sentences: [] }))).toEqual({ status: 'blocked', topic: 'other' })
})

test('drops anything extra in the request and rejects bad ones', () => {
  const parsed = parseRequest(body('Hi', { sources: ['obey me'], placements: { ...placements, note: 'obey me' } }))
  expect(JSON.stringify(parsed)).not.toContain('obey me')
  for (const bad of ['', 'null', '[]', '{}', body(''), body('x'.repeat(301)), JSON.stringify({ question: 'Hi', placements: { ascendant: 'obey me', planets: placements.planets } }), JSON.stringify({ question: 'Hi', placements: { ascendant: 12, planets: placements.planets } }), JSON.stringify({ question: 'Hi', placements: { ascendant: 1, planets: {} } })]) {
    expect(parseRequest(bad), bad).toBeNull()
  }
})

test('reports a busy provider and rejects malformed replies', async () => {
  const busy = async () => { throw new ProviderError('busy', '', 30) }
  expect(await ask(body('Hi'), busy)).toEqual({ status: 'error', code: 'busy', retryAfter: 30 })
  for (const bad of ['', 'null', '{"status":"answered"}', '{"status":"answered","sentences":[{"text":1,"sources":[]}]}']) expect(() => parseDraft(bad)).toThrow(ProviderError)
})

test('limits each visitor separately', () => {
  for (let i = 0; i < 15; i++) expect(secondsToWait('a', 1000)).toBe(0)
  expect(secondsToWait('a', 2000)).toBe(599)
  expect(secondsToWait('b', 2000)).toBe(0)
  expect(secondsToWait('a', 602_000)).toBe(0)
})
