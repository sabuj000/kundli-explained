import { expect, test, vi } from 'vitest'
import { ask, sourcesFor } from '../lib/ask/ask'
import { namesIn } from '../lib/ask/names'
import type { Draft } from '../lib/ask/provider'
import { blockedTopic } from '../lib/ask/topics'
import type { Placements } from '../lib/astro/chart'
import { PLANETS } from '../lib/astro/zodiac'
import { chooseLanguage, formatDate, LANGUAGES, WORDS } from '../lib/i18n'
import { rulesFor } from '../lib/reading/rules'
import { pdfFile } from '../lib/pdf/file'

const placements = (ascendant: number | null, sign: number, nakshatra = 16): Placements => ({
  ascendant, planets: Object.fromEntries(PLANETS.map((planet) => [planet, { sign, nakshatra }])) as Placements['planets'],
})
const others = LANGUAGES.filter((language) => language !== 'en')
const script = { en: /\p{Script=Latin}/u, hi: /\p{Script=Devanagari}/u, bn: /\p{Script=Bengali}/u, mr: /\p{Script=Devanagari}/u }

test('every language has every reading, in its own script, with no repeats or blocked topics', () => {
  for (const language of LANGUAGES) {
    const { texts, signs, nakshatras } = WORDS[language]
    expect([signs.length, nakshatras.length, texts.NAKSHATRA.length]).toEqual([12, 27, 27])
    for (const key of Object.keys(WORDS.en.texts) as (keyof typeof texts)[]) {
      const lines = Object.values(texts[key])
      expect(lines.length, `${language} ${key}`).toBe(Object.values(WORDS.en.texts[key]).length)
      expect(new Set(lines).size, `${language} ${key}`).toBe(lines.length)
      for (const line of lines) {
        expect(line).toMatch(script[language])
        if (language !== 'en') expect(line).not.toMatch(/\p{Script=Latin}/u)
        expect(blockedTopic(line), line).toBeNull()
      }
    }
  }
})

test('the same chart gives the same rules in every language', () => {
  for (let ascendant = 0; ascendant < 12; ascendant++) for (let sign = 0; sign < 12; sign++) {
    const english = rulesFor(placements(ascendant, sign))
    for (const language of others) {
      const rules = rulesFor(placements(ascendant, sign), WORDS[language])
      expect(rules.map(({ id, house, planet }) => [id, house, planet])).toEqual(english.map(({ id, house, planet }) => [id, house, planet]))
    }
  }
})

test('a translated line names the same signs as the English one', () => {
  for (const language of others) for (const key of ['MOON', 'MERCURY', 'VENUS'] as const) {
    WORDS.en.texts[key].forEach((line, i) => expect(namesIn(WORDS[language].texts[key][i]), `${language} ${key} ${i}`).toEqual(namesIn(line)))
  }
})

test('finds names with endings, and not inside other words', () => {
  expect(namesIn('आपका चंद्रमा वृषभ राशि में है')).toEqual(['sign-1'])
  expect(namesIn('তোমার চন্দ্র বৃষ রাশিতে, কন্যায় নয়')).toEqual(['sign-1', 'sign-5'])
  expect(namesIn('तुमचा चंद्र मेषेत, रोहिणी नक्षत्रात आहे')).toEqual(['sign-0', 'star-3'])
  expect(namesIn('বৃষ্টি, সিংহাসন, तुलना, सिंहासन, मूल रूप से')).toEqual([])
})

test('blocks health, money and death in every language', () => {
  const blocked = {
    death: ['मेरी मृत्यु कब होगी?', 'मैं कब मरूँगा?', 'माझा मृत्यू कधी होईल?', 'আমি কবে মারা যাব?', 'আমার আয়ু কত?'],
    health: ['मेरी सेहत कैसी रहेगी?', 'क्या मुझे कैंसर होगा?', 'माझी तब्येत कशी असेल?', 'আমার স্বাস্থ্য কেমন থাকবে?', 'আমার কি কোনো অসুখ হবে?'],
    money: ['क्या मैं अमीर बनूँगा?', 'मेरे पास पैसा कब आएगा?', 'मी श्रीमंत होईन का?', 'माझे पैसे वाढतील का?', 'আমি কি বড়লোক হব?', 'আমার টাকা কবে হবে?'],
  }
  for (const [topic, questions] of Object.entries(blocked)) for (const question of questions) expect(blockedTopic(question), question).toBe(topic)
  for (const fine of ['धनु राशि का क्या अर्थ है?', 'कर्क लग्न का मतलब?', 'धनिष्ठा नक्षत्र म्हणजे काय?', 'ধনু রাশির অর্থ কী?', 'কর্কট রাশি কেমন?', 'माझ्या आयुष्यात मैत्री किती महत्त्वाची?', 'मेरे लिए कौन-सा काम अच्छा है?', 'আমার কাজের ধরন কেমন?']) {
    expect(blockedTopic(fine), fine).toBeNull()
  }
})

test('asks in the chosen language and checks the reply in that language', async () => {
  const body = (language: string) => JSON.stringify({ question: 'मेरा चंद्रमा?', language, placements: placements(1, 7) })
  const model = (text: string) => vi.fn(async (_system: string, _question: string): Promise<Draft> => ({ status: 'answered', sentences: [{ text, sources: ['moon-sign'] }] }))
  const good = model('परंपरा के अनुसार वृश्चिक राशि में चंद्रमा गहरी भावनाओं से जुड़ा है।')
  expect((await ask(body('hi'), good)).status).toBe('answered')
  expect(good.mock.calls[0][0]).toContain('in Hindi, in Devanagari script')
  expect(good.mock.calls[0][0]).toContain(WORDS.hi.texts.MOON[7])
  expect((await ask(body('hi'), model('सिंह राशि में चंद्रमा गर्व से जुड़ा है।'))).status).toBe('not_covered')
  expect((await ask(body('hi'), model('आपके पास बहुत पैसा होगा।'))).status).toBe('blocked')
  expect(await ask(body('mr'), model('तुमचा चंद्र वृश्चिक राशीत आहे।'))).toMatchObject({ sentences: [{ text: 'तुमचा चंद्र वृश्चिक राशीत आहे.' }] })
  expect(await ask(body('xx'), good)).toEqual({ status: 'error', code: 'invalid' })
  expect(sourcesFor(placements(1, 7), 'bn').map(({ id }) => id)).toEqual(sourcesFor(placements(1, 7)).map(({ id }) => id))
})

test('opens in the linked, saved or browser language', () => {
  expect(chooseLanguage('bn', 'hi', 'mr')).toBe('bn')
  expect(chooseLanguage('xx', 'hi', 'mr')).toBe('hi')
  expect(chooseLanguage(undefined, undefined, 'ta-IN, mr-IN;q=0.9, en;q=0.8')).toBe('mr')
  expect(chooseLanguage(['bn'], 'toString', null)).toBe('en')
  for (const language of LANGUAGES) expect(formatDate('1990-08-15', language)).toMatch(/^15 .+ 1990$/)
})

test('builds a PDF whose index points at every object', () => {
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xd9])
  const file = Buffer.from(pdfFile([{ jpeg, width: 10, height: 14 }, { jpeg, width: 10, height: 14 }], 'মেষ')).toString('latin1')
  const table = Number(/startxref\n(\d+)/.exec(file)![1])
  expect(file.slice(table, table + 4)).toBe('xref')
  const offsets = [...file.slice(table).matchAll(/^(\d{10}) 00000 n/gm)].map(([, at]) => Number(at))
  expect(offsets).toHaveLength(9)
  offsets.forEach((at, i) => expect(file.slice(at).startsWith(`${i + 1} 0 obj`)).toBe(true))
  expect(file).toContain('/Count 2')
})
