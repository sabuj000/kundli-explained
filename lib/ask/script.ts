// Helpers for matching words in Devanagari and Bengali, where \b and \w don't work.

/** Spelling variants of the same word compare as equal: with or without a nukta, and either kind of nasal dot. */
export const fold = (text: string) => text.normalize('NFD').replace(/[\u093C\u09BC\u200C\u200D]/g, '').replace(/\u0901/g, '\u0902')

export const WORD_START = '(?<![\\p{L}\\p{M}])'
export const WORD_END = '(?![\\p{L}\\p{M}])'
