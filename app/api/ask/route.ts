import { ask } from '../../../lib/ask/ask'
import { askModel, isConfigured } from '../../../lib/ask/provider'
import type { AskReply } from '../../../lib/ask/types'
import { secondsToWait } from '../../../lib/ask/visitor-limit'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const MAX_BODY = 4000
const reply = (body: AskReply, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } })

function fromAnotherSite(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin) return false
  try {
    return new URL(origin).host !== (request.headers.get('x-forwarded-host') ?? request.headers.get('host'))
  } catch {
    return true
  }
}

export const GET = () => Response.json({ configured: isConfigured() }, { headers: { 'cache-control': 'no-store' } })

export async function POST(request: Request) {
  if (fromAnotherSite(request)) return reply({ status: 'error', code: 'invalid' }, 403)
  if (!isConfigured()) return reply({ status: 'error', code: 'not_set_up' }, 503)
  const body = await request.text()
  if (body.length > MAX_BODY) return reply({ status: 'error', code: 'invalid' }, 413)
  const visitor = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'
  const retryAfter = secondsToWait(visitor)
  if (retryAfter) return reply({ status: 'error', code: 'busy', retryAfter }, 429)
  const result = await ask(body, askModel)
  const status = result.status !== 'error' ? 200 : result.code === 'invalid' ? 400 : result.code === 'busy' ? 429 : 502
  return reply(result, status)
}
