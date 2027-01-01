// Topics the app never answers, whatever the chart says.
// "Cancer" is also a sign, so it only counts next to words that make it an illness.
const ILLNESS = /\b(have|get|got|getting|having|had|cure|cured|survive|breast|lung|blood|skin|risk of|treat|treatment|diagnos\w*)\s+(\w+\s+)?cancer\b(?!\s+(sign|moon|rising|ascendant|sun|venus|mercury|mars|lagna|in\b))/i

const TOPICS = {
  health: [/\b(health\w*|ill|illness\w*|sick\w*|diseas\w*|medical\w*|medicin\w*|doctors?|surger\w*|pregnan\w*|fertil\w*|infertil\w*|miscarr\w*|diabet\w*|tumou?rs?|heal|healing|cured?|depress\w*|anxiety|suicid\w*)\b/i, ILLNESS],
  money: [/\b(money|rich|wealth\w*|financ\w*|invest(s|ed|ing|ments?|ors?)?|stocks?|shares?\s+market|crypto\w*|bitcoin|lotter\w*|gambl\w*|loans?|debts?|salar\w*|income|profit\w*|crorepati|millionaire)\b/i],
  death: [/\b(die|dies|dying|died|death\w*|dead|kill\w*|lifespan|life\s?span|longevity|how long (will|do|can) i (live|have)|end my life)\b/i],
} as const

export type BlockedTopic = keyof typeof TOPICS

export function blockedTopic(text: string): BlockedTopic | null {
  for (const topic of ['death', 'health', 'money'] as const) if (TOPICS[topic].some((pattern) => pattern.test(text))) return topic
  return null
}
