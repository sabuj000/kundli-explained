// The only file that knows about the AI provider. Groq hosts open models on a free plan.
import type { Sentence } from './types'

const TIMEOUT_MS = 20_000
const MAX_TOKENS = 1600 // includes the model's reasoning

export type Draft = { status: 'answered' | 'not_covered' | 'blocked_topic'; sentences: Sentence[] }
export type AskModel = (system: string, question: string) => Promise<Draft>

const settings = () => ({
  key: process.env.GROQ_API_KEY?.trim() ?? '',
  // Free limits are per model, so the second is tried when the first is busy.
  models: [process.env.ASK_MODEL?.trim() || 'openai/gpt-oss-120b', process.env.ASK_FALLBACK_MODEL?.trim() || 'openai/gpt-oss-20b'],
})
export const isConfigured = () => settings().key !== ''

export class ProviderError extends Error {
  constructor(readonly kind: 'busy' | 'unavailable', detail: string, readonly retryAfter?: number) {
    super(detail)
  }
}

const SCHEMA = {
  type: 'object', additionalProperties: false, required: ['status', 'sentences'],
  properties: {
    status: { type: 'string', enum: ['answered', 'not_covered', 'blocked_topic'] },
    sentences: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false, required: ['text', 'sources'],
        properties: { text: { type: 'string' }, sources: { type: 'array', items: { type: 'string' } } },
      },
    },
  },
}

export function parseDraft(content: unknown): Draft {
  try {
    const draft = JSON.parse(String(content)) as Draft
    const sentencesFine = Array.isArray(draft.sentences) && draft.sentences.every(
      (s) => typeof s?.text === 'string' && Array.isArray(s.sources) && s.sources.every((id) => typeof id === 'string'),
    )
    if (sentencesFine && ['answered', 'not_covered', 'blocked_topic'].includes(draft.status)) return draft
  } catch {
    // Reported below.
  }
  throw new ProviderError('unavailable', 'The model reply was not in the expected format')
}

async function call(model: string, system: string, question: string): Promise<Draft> {
  let response: Response
  try {
    response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { authorization: `Bearer ${settings().key}`, 'content-type': 'application/json' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      body: JSON.stringify({
        model,
        messages: [{ role: 'system', content: system }, { role: 'user', content: question }],
        temperature: 0.1,
        max_completion_tokens: MAX_TOKENS,
        reasoning_effort: 'medium',
        include_reasoning: false,
        response_format: { type: 'json_schema', json_schema: { name: 'answer', strict: true, schema: SCHEMA } },
      }),
    })
  } catch {
    throw new ProviderError('unavailable', 'The provider did not respond')
  }
  if (response.status === 429) {
    const wait = Math.ceil(Number(response.headers.get('retry-after')))
    throw new ProviderError('busy', 'The free limit is used up', wait > 0 ? wait : undefined)
  }
  if (!response.ok) throw new ProviderError('unavailable', `The provider returned ${response.status}`)
  const data = (await response.json().catch(() => null)) as { choices?: { message?: { content?: unknown } }[] } | null
  return parseDraft(data?.choices?.[0]?.message?.content)
}

export const askModel: AskModel = async (system, question) => {
  const [first, second] = settings().models
  try {
    return await call(first, system, question)
  } catch (error) {
    try {
      return await call(second, system, question)
    } catch (fallback) {
      throw fallback instanceof ProviderError && fallback.kind === 'busy' ? fallback : error
    }
  }
}
