import type { Words } from '../lib/i18n/words'
import type { Rule, Section } from '../lib/reading/rules'

export function Reading({ ui, rules, openRule, onToggle }: { ui: Words['ui']; rules: Rule[]; openRule: string | null; onToggle: (id: string) => void }) {
  return (Object.keys(ui.sections) as Section[]).map((section) => {
    const lines = rules.filter((rule) => rule.section === section)
    if (!lines.length) return null
    return (
      <section key={section} className="reading">
        <h2>{ui.sections[section]}</h2>
        {lines.map(({ id, text, placement, reason }) => {
          const open = id === openRule
          return (
            <div key={id} id={`rule-${id}`} className={open ? 'line open' : 'line'}>
              <p>
                {text}{' '}
                <button type="button" className="text-button" aria-expanded={open} aria-controls={`why-${id}`} aria-label={`${ui.why} ${placement}`} onClick={() => onToggle(id)}>{ui.why}</button>
              </p>
              <p id={`why-${id}`} className="why" hidden={!open}><strong>{placement}:</strong> {reason}</p>
            </div>
          )
        })}
      </section>
    )
  })
}
