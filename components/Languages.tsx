import { LANGUAGES, OWN_NAMES, WORDS, type Language } from '../lib/i18n'

export function Languages({ language, onChange }: { language: Language; onChange: (language: Language) => void }) {
  return (
    <div className="languages" role="group" aria-label={WORDS[language].ui.language}>
      {LANGUAGES.map((each) => (
        <button key={each} type="button" lang={each} aria-pressed={each === language} onClick={() => onChange(each)}>{OWN_NAMES[each]}</button>
      ))}
    </div>
  )
}
