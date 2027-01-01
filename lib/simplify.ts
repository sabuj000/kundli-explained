/** Makes spellings comparable: no capitals, accents or punctuation. Vowel signs in Indian scripts stay, because they change the word. */
export const simplify = (text: string) =>
  text.normalize('NFD').replace(/[\u0300-\u036f\u093c\u09bc\u200c\u200d]/g, '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim()
