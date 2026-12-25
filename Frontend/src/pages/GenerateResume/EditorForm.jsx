import Field from '../../components/ui/Field'
import { useAi } from '../../lib/ai'
import { SECTIONS, toLines, toText, uid } from '../../lib/resume'
import { useState } from 'react'

const PERSONAL = [
  ['fullName', 'Full name', 'Juan Dela Cruz'],
  ['headline', 'Target job title', 'Frontend Developer'],
  ['email', 'Email', 'you@example.com'],
  ['phone', 'Phone', '+63 900 000 0000'],
  ['location', 'Location', 'City, Country'],
  ['linkedin', 'LinkedIn', 'linkedin.com/in/you'],
  ['website', 'Website / portfolio', 'github.com/you'],
]

const FIELDS = {
  experience: [['role', 'Job title'], ['company', 'Company'], ['location', 'Location'], ['start', 'Start', 'Jan 2024'], ['end', 'End', 'Present']],
  projects: [['name', 'Project name'], ['link', 'Link']],
  education: [['degree', 'Degree'], ['school', 'School'], ['location', 'Location'], ['start', 'Start'], ['end', 'End']],
  skills: [['category', 'Category', 'Languages'], ['items', 'Skills (comma separated)', 'JavaScript, SQL']],
}

const LONG = {
  experience: ['bullets', 'What you did (one bullet per line)'],
  projects: ['bullets', 'What you built (one bullet per line)'],
  education: ['details', 'Honors, coursework (optional, one per line)'],
}

const BulletHelper = ({ item, onApply }) => {
  const [suggestion, setSuggestion] = useState(null)
  const { busy, error, run } = useAi()

  const improve = async () => {
    const data = await run('bullets', { bullets: item.bullets, role: item.role || item.name })
    if (data) setSuggestion(data.bullets)
  }

  return (
    <div className="mt-2">
      <button className="btn-ai" disabled={busy || !toLines(item.bullets).length} onClick={improve}>{busy ? 'Writing…' : 'Improve with AI'}</button>
      {error && <p role="alert" className="mt-2 text-sm text-warn">{error}</p>}
      {suggestion && (
        <div className="mt-2 rounded-md border border-ink bg-lime/20 p-3 text-sm">
          <ul className="list-disc space-y-1 pl-4">{suggestion.map((b, i) => <li key={i}>{b}</li>)}</ul>
          <div className="mt-2 flex gap-2">
            <button className="btn-primary" onClick={() => { onApply(suggestion.join('\n')); setSuggestion(null) }}>Replace mine</button>
            <button className="btn" onClick={() => setSuggestion(null)}>Keep mine</button>
          </div>
        </div>
      )}
    </div>
  )
}

const Section = ({ name, items, update }) => {
  const { title, empty } = SECTIONS[name]
  const change = (id, key, value) => update((r) => ({ ...r, [name]: r[name].map((i) => (i.id === id ? { ...i, [key]: value } : i)) }))
  const move = (index, step) => update((r) => {
    const list = [...r[name]]
    ;[list[index], list[index + step]] = [list[index + step], list[index]]
    return { ...r, [name]: list }
  })

  return (
    <section className="card">
      <h2 className="text-lg font-semibold">{title}</h2>
      {items.map((item, index) => (
        <div key={item.id} className="mt-3 border-t border-line pt-3">
          <div className="grid gap-3 sm:grid-cols-2">
            {FIELDS[name].map(([key, label, placeholder]) => (
              <Field key={key} label={label} placeholder={placeholder} value={item[key]} onChange={(v) => change(item.id, key, v)} />
            ))}
          </div>
          {LONG[name] && <Field className="mt-3" multiline rows={4} label={LONG[name][1]} value={item[LONG[name][0]]} onChange={(v) => change(item.id, LONG[name][0], v)} />}
          {(name === 'experience' || name === 'projects') && <BulletHelper item={item} onApply={(v) => change(item.id, 'bullets', v)} />}
          <div className="mt-1 flex justify-end">
            <button className="btn-ghost" disabled={index === 0} onClick={() => move(index, -1)}>Move up</button>
            <button className="btn-ghost" disabled={index === items.length - 1} onClick={() => move(index, 1)}>Move down</button>
            <button className="btn-ghost" onClick={() => window.confirm('Remove this entry?') && update((r) => ({ ...r, [name]: r[name].filter((i) => i.id !== item.id) }))}>Remove</button>
          </div>
        </div>
      ))}
      <button className="btn mt-3" onClick={() => update((r) => ({ ...r, [name]: [...r[name], { ...empty, id: uid() }] }))}>+ Add {title.toLowerCase()}</button>
    </section>
  )
}

const Summary = ({ resume, update }) => {
  const [options, setOptions] = useState([])
  const { busy, error, run } = useAi()
  const hasContent = resume.experience.length || resume.projects.length || resume.education.length || resume.skills.length

  const write = async () => {
    const data = await run('summary', { resume: toText(resume, { contact: false }), target: resume.personal.headline })
    if (data) setOptions(data.options)
  }

  return (
    <section className="card">
      <h2 className="text-lg font-semibold">Summary</h2>
      <Field className="mt-3" multiline rows={4} label="2–3 sentences" value={resume.summary} onChange={(v) => update((r) => ({ ...r, summary: v }))} />
      <button className="btn-ai mt-2" disabled={busy || !hasContent} onClick={write}>{busy ? 'Writing…' : 'Suggest with AI'}</button>
      {!hasContent && <p className="mt-1 text-xs text-muted">Add experience, projects or skills first.</p>}
      {error && <p role="alert" className="mt-2 text-sm text-warn">{error}</p>}
      {options.map((option, i) => (
        <div key={i} className="mt-2 rounded-md border border-ink bg-lime/20 p-3 text-sm">
          <p>{option}</p>
          <button className="btn mt-2" onClick={() => { update((r) => ({ ...r, summary: option })); setOptions([]) }}>Use this one</button>
        </div>
      ))}
    </section>
  )
}

const EditorForm = ({ resume, update }) => (
  <div className="space-y-4">
    <section className="card">
      <h2 className="text-lg font-semibold">Personal details</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {PERSONAL.map(([key, label, placeholder]) => (
          <Field key={key} label={label} placeholder={placeholder} value={resume.personal[key]}
            onChange={(v) => update((r) => ({ ...r, personal: { ...r.personal, [key]: v } }))} />
        ))}
      </div>
    </section>
    <Summary resume={resume} update={update} />
    {Object.keys(SECTIONS).map((name) => <Section key={name} name={name} items={resume[name]} update={update} />)}
    <section className="card">
      <h2 className="text-lg font-semibold">Certifications</h2>
      <Field className="mt-3" multiline rows={3} label="One per line" value={resume.certifications} onChange={(v) => update((r) => ({ ...r, certifications: v }))} />
    </section>
  </div>
)

export default EditorForm
