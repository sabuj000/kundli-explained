import type { Rule, Section } from '../lib/reading/rules'

const SECTIONS: Record<Section, string> = { personality: 'Personality', work: 'Work', relationships: 'Relationships' }

export function Reading({ rules, openRule, onToggle }: { rules: Rule[]; openRule: string | null; onToggle: (id: string) => void }) {
  return (Object.keys(SECTIONS) as Section[]).map((section) => {
    const lines = rules.filter((rule) => rule.section === section)
    if (!lines.length) return null
    return (
      <section key={section} className="reading">
        <h2>{SECTIONS[section]}</h2>
        {lines.map(({ id, text, placement, reason }) => {
          const open = id === openRule
          return (
            <div key={id} id={`rule-${id}`} className={open ? 'line open' : 'line'}>
              <p>
                {text}{' '}
                <button type="button" className="text-button" aria-expanded={open} aria-controls={`why-${id}`} aria-label={`Why? ${placement}`} onClick={() => onToggle(id)}>Why?</button>
              </p>
              <p id={`why-${id}`} className="why" hidden={!open}><strong>{placement}.</strong> {reason}</p>
            </div>
          )
        })}
      </section>
    )
  })
}
