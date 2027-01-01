import type { Placements } from '../astro/chart'
import type { Language } from '../i18n'
import type { BlockedTopic } from './topics'

export const MAX_QUESTION = 300
export type AskRequest = { question: string; language: Language; placements: Placements }
export type Sentence = { text: string; sources: string[] }
export type AskReply =
  | { status: 'answered'; sentences: Sentence[] }
  | { status: 'not_covered' }
  | { status: 'blocked'; topic: BlockedTopic | 'other' }
  | { status: 'error'; code: 'invalid' | 'busy' | 'unavailable' | 'not_set_up'; retryAfter?: number }
