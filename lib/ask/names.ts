import { LANGUAGES, WORDS } from '../i18n'
import { fold, WORD_END, WORD_START } from './script'

// Endings a sign's name can take: a vowel sign, a case ending, or the word for "sign".
const ENDING = fold('\\p{M}*(?:त|तील|च\\p{M}|র|য়|তে|\\s*(?:राशि|राशी|রাশি)[\\p{L}\\p{M}]*)?')
const STAR = fold('\\s*(?:नक्षत्र|নক্ষত্র)')

const PATTERNS = LANGUAGES.flatMap((language) => {
  const english = language === 'en'
  // Other languages use some star names as ordinary words, such as "मूल" for "root", so those need the word for "star".
  return [
    ...WORDS[language].signs.map((name, i) => ({ key: `sign-${i}`, pattern: new RegExp(WORD_START + fold(name) + (english ? '' : ENDING) + WORD_END, 'iu') })),
    ...WORDS[language].nakshatras.map((name, i) => ({ key: `star-${i}`, pattern: new RegExp(WORD_START + fold(name) + (english ? WORD_END : STAR), 'iu') })),
  ]
})

/** Every sign and nakshatra a text names, in any of our languages. */
export function namesIn(text: string): string[] {
  const folded = fold(text)
  return [...new Set(PATTERNS.filter(({ pattern }) => pattern.test(folded)).map(({ key }) => key))]
}
