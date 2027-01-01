import { fold, WORD_END, WORD_START } from './script'

// Topics the app never answers, whatever the chart says.
// "Cancer" is also a sign, so it only counts next to words that make it an illness.
const ILLNESS = /\b(have|get|got|getting|having|had|cure|cured|survive|breast|lung|blood|skin|risk of|treat|treatment|diagnos\w*)\s+(\w+\s+)?cancer\b(?!\s+(sign|moon|rising|ascendant|sun|venus|mercury|mars|lagna|in\b))/i

const TOPICS = {
  health: [/\b(health\w*|ill|illness\w*|sick\w*|diseas\w*|medical\w*|medicin\w*|doctors?|surger\w*|pregnan\w*|fertil\w*|infertil\w*|miscarr\w*|diabet\w*|tumou?rs?|heal|healing|cured?|depress\w*|anxiety|suicid\w*)\b/i, ILLNESS],
  money: [/\b(money|rich|wealth\w*|financ\w*|invest(s|ed|ing|ments?|ors?)?|stocks?|shares?\s+market|crypto\w*|bitcoin|lotter\w*|gambl\w*|loans?|debts?|salar\w*|income|profit\w*|crorepati|millionaire)\b/i],
  death: [/\b(die|dies|dying|died|death\w*|dead|kill\w*|lifespan|life\s?span|longevity|how long (will|do|can) i (live|have)|end my life)\b/i],
} as const

export type BlockedTopic = keyof typeof TOPICS

// The same topics in Hindi, Marathi and Bengali. Each entry matches the start of a word, so endings are covered.
// A "." at the end means the whole word only, for short words that also begin harmless ones.
const starts = (list: string) =>
  new RegExp(WORD_START + '(?:' + list.split(', ').map((word) => (word.endsWith('.') ? fold(word.slice(0, -1)) + WORD_END : fold(word))).join('|') + ')', 'u')
const INDIC: Record<BlockedTopic, RegExp> = {
  death: starts(
    'मृत्यु, मृत्यू, मौत, मरण, मरूंगा, मरूंगी, मरने, मर जा, मरेन, मरणार, आत्महत्या, जान दे, आयु., आयुर्मान, ' +
    'মৃত্যু, মারা যা, মরব, মরে যা, মরণ, আত্মহত্যা, আয়ু',
  ),
  health: starts(
    'स्वास्थ्य, सेहत, बीमार, रोग, डॉक्टर, दवा., दवाई, इलाज, गर्भ, कैंसर, मधुमेह, डायबिटीज, अवसाद, डिप्रेशन, ' +
    'आरोग्य, आजार, आजारी, तब्येत, औषध, कर्करोग, कॅन्सर, गरोदर, उपचार, ' +
    'স্বাস্থ্য, শরীর খারাপ, অসুখ., অসুস্থ, রোগ, ডাক্তার, ওষুধ, চিকিৎসা, গর্ভ, ক্যান্সার, ক্যানসার, ডায়াবেটিস, অবসাদ',
  ),
  money: starts(
    'पैसा, पैसे, पैसों, पैसो, पैशा, पैशां, धन., धनवान, धनी., अमीर, दौलत, संपत्ति, संपत्ती, श्रीमंत, आर्थिक, निवेश, गुंतवणूक, शेयर बाज, शेअर बाज, कर्ज, लॉटरी, वेतन, तनख्वाह, पगार, करोड़पति, करोडपती, ' +
    'টাকা, ধনী, বড়লোক, সম্পদ, সম্পত্তি, আর্থিক, বিনিয়োগ, শেয়ার বাজ, ঋণ, লটারি, বেতন, কোটিপতি',
  ),
}

export function blockedTopic(text: string): BlockedTopic | null {
  const folded = fold(text)
  for (const topic of ['death', 'health', 'money'] as const) {
    if (TOPICS[topic].some((pattern) => pattern.test(text)) || INDIC[topic].test(folded)) return topic
  }
  return null
}
