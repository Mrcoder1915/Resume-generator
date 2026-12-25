import Field from '../../components/ui/Field'
import { useAi } from '../../lib/ai'
import { checklist, scoreKeywords, toText } from '../../lib/resume'

const AtsPanel = ({ resume, update, pageCount }) => {
  const { busy, error, run } = useAi()
  const { analysis } = resume
  const result = analysis && scoreKeywords(resume, analysis.keywords)
  const checks = checklist(resume, pageCount)

  const analyze = async () => {
    const data = await run('match', { jobDescription: resume.jobDescription, resume: toText(resume, { contact: false }) })
    if (data) update((r) => ({ ...r, analysis: data }))
  }

  return (
    <div className="space-y-4">
      <section className="card">
        <h2 className="text-lg font-semibold">Match a job post</h2>
        <Field className="mt-3" multiline rows={8} label="Job description" placeholder="Paste the full job post here"
          value={resume.jobDescription} onChange={(v) => update((r) => ({ ...r, jobDescription: v }))} />
        <button className="btn-ai mt-2" disabled={busy || !resume.jobDescription.trim()} onClick={analyze}>{busy ? 'Analyzing…' : 'Analyze with AI'}</button>
        {error && <p role="alert" className="mt-2 text-sm text-warn">{error}</p>}
      </section>

      {result && (
        <section className="card">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-semibold">Keyword coverage{analysis.jobTitle && ` · ${analysis.jobTitle}`}</h2>
            <span className="font-display text-3xl font-extrabold">{result.score}%</span>
          </div>
          <progress className="h-2 w-full accent-cobalt" max="100" value={result.score} aria-label="Keyword coverage" />
          <p className="text-xs text-muted">An estimate that updates as you type. Each employer’s system scores differently. Add a keyword only if it is true for you.</p>
          {[['Missing', false], ['Covered', true]].map(([label, found]) => (
            <div key={label} className="mt-3">
              <h3 className="label">{label}</h3>
              <ul className="flex flex-wrap gap-1.5">
                {result.items.filter((k) => k.found === found).map((k) => (
                  <li key={k.term} className={`rounded-full border px-2.5 py-0.5 text-xs ${found ? 'border-good/40 text-good' : 'border-ink bg-lime/40'}`}>
                    {k.term}{k.importance === 'required' && ' *'}
                  </li>
                ))}
                {!result.items.some((k) => k.found === found) && <li className="text-xs text-muted">None</li>}
              </ul>
            </div>
          ))}
          <p className="mt-2 text-xs text-muted">* required by the job post</p>
          {analysis.tips.length > 0 && (
            <>
              <h3 className="label mt-4">Suggested edits</h3>
              <ul className="list-disc space-y-1 pl-4 text-sm">{analysis.tips.map((tip, i) => <li key={i}>{tip}</li>)}</ul>
            </>
          )}
        </section>
      )}

      <section className="card">
        <h2 className="text-lg font-semibold">ATS checklist · {checks.filter((c) => c.ok).length}/{checks.length}</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {checks.map((c) => (
            <li key={c.label} className={c.ok ? 'text-good' : 'text-ink'}>
              <span aria-hidden="true">{c.ok ? '✓' : '○'}</span> {c.label}<span className="sr-only">{c.ok ? ' (done)' : ' (to do)'}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

export default AtsPanel
