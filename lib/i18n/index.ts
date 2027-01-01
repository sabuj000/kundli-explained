import { bn } from './bn'
import { en } from './en'
import { hi } from './hi'
import { mr } from './mr'
import type { Words } from './words'

export const WORDS = { en, hi, bn, mr } satisfies Record<string, Words>
export type Language = keyof typeof WORDS
export const LANGUAGES = Object.keys(WORDS) as Language[]

/** Each language's name for itself, for the language buttons. */
export const OWN_NAMES: Record<Language, string> = { en: 'English', hi: 'हिन्दी', bn: 'বাংলা', mr: 'मराठी' }
/** Names and scripts the AI is told to write in. */
export const ENGLISH_NAMES: Record<Language, string> = { en: 'English', hi: 'Hindi, in Devanagari script', bn: 'Bengali, in Bengali script', mr: 'Marathi, in Devanagari script' }

/** Ways to present a meaning as tradition. The AI states meanings as fact in these languages unless it is shown how not to. */
export const TRADITION: Record<Language, string> = {
  en: '"is linked with", "tradition suggests", "you may"',
  hi: '"परंपरा के अनुसार", "से जुड़ा माना जाता है", "हो सकता है"',
  bn: '"পরম্পরা অনুযায়ী", "সঙ্গে যুক্ত বলে মনে করা হয়", "হতে পারে"',
  mr: '"परंपरेनुसार", "याच्याशी जोडले जाते", "असू शकते"',
}

export const isLanguage = (value: unknown): value is Language => typeof value === 'string' && Object.hasOwn(WORDS, value)

/** The language to open in: a link's choice, then the visitor's last choice, then the browser's first language we have. */
export function chooseLanguage(linked: unknown, saved: unknown, accepted: string | null): Language {
  if (isLanguage(linked)) return linked
  if (isLanguage(saved)) return saved
  const wanted = (accepted ?? '').split(',').map((item) => item.trim().slice(0, 2).toLowerCase())
  return wanted.find(isLanguage) ?? 'en'
}

/** Dates in the reader's language, with the same digits as the chart. */
export function formatDate(date: string, language: Language) {
  const [year, month, day] = date.split('-').map(Number)
  const locale = language === 'en' ? 'en-GB' : `${language}-IN-u-nu-latn`
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(Date.UTC(year, month - 1, day))
}
