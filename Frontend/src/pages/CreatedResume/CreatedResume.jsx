import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { deleteResume, loadResumes, newResume, saveResume, uid } from '../../lib/resume'
import { useAi } from '../../lib/ai'
import { useAuth } from '../../lib/authContext'
import { pushLater, removeRemote } from '../../lib/cloud'

const CreatedResume = () => {
  const navigate = useNavigate()
  const [resumes, setResumes] = useState(loadResumes)
  const [importing, setImporting] = useState(false)
  const [text, setText] = useState('')
  const [fileError, setFileError] = useState('')
  const { busy, error, run } = useAi()
  const { user, syncError } = useAuth()

  const open = (resume) => {
    saveResume(resume)
    if (user) pushLater(resume)
    navigate(`/GenerateResume/${resume.id}`)
  }

  const importText = async () => {
    const data = await run('import', { text })
    if (data) open(newResume(data))
  }

  const restore = async (event) => {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      if (!data.personal) throw new Error('not a resume')
      open({ ...newResume(data), title: data.title || 'Restored resume', template: data.template || 'classic', page: data.page || 'a4', jobDescription: data.jobDescription || '' })
    } catch {
      setFileError('That file is not a Plainfit backup.')
    }
  }

  const duplicate = (resume) => {
    const copy = { ...resume, id: uid(), title: `${resume.title} (copy)`, updatedAt: Date.now() }
    saveResume(copy)
    if (user) pushLater(copy)
    setResumes(loadResumes())
  }

  const remove = async (resume) => {
    if (!window.confirm(`Delete "${resume.title}"? This cannot be undone.`)) return
    setFileError('')
    if (user) {
      try {
        await removeRemote(resume.id)
      } catch {
        setFileError('Could not delete it from your account. Check the server and try again.')
        return
      }
    }
    deleteResume(resume.id)
    setResumes(loadResumes())
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-extrabold">My resumes</h1>
      <p className="mt-1 text-sm text-muted">
        {user ? 'Saved to your account and this browser.' : <>Saved in this browser only. <Link to="/account" className="underline">Sign in</Link> to reach them from other devices.</>}
      </p>
      {syncError && <p role="alert" className="mt-2 text-sm text-warn">{syncError}</p>}

      <div className="mt-5 flex flex-wrap gap-2">
        <button className="btn-primary" onClick={() => open(newResume())}>New blank resume</button>
        <button className="btn-ai" onClick={() => setImporting(!importing)} aria-expanded={importing}>Import with AI</button>
        <label className="btn cursor-pointer focus-within:border-cobalt">
          Restore backup
          <input type="file" accept="application/json" className="sr-only" onChange={restore} />
        </label>
      </div>
      {fileError && <p role="alert" className="mt-2 text-sm text-warn">{fileError}</p>}

      {importing && (
        <div className="card mt-4">
          <label className="label" htmlFor="paste">Paste your current resume or LinkedIn profile text</label>
          <textarea id="paste" className="input h-48" value={text} onChange={(e) => setText(e.target.value)} />
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <button className="btn-ai" disabled={busy || !text.trim()} onClick={importText}>{busy ? 'Reading…' : 'Create resume from text'}</button>
            <span className="text-xs text-muted">The text is sent to the AI service.</span>
          </div>
          {error && <p role="alert" className="mt-2 text-sm text-warn">{error}</p>}
        </div>
      )}

      <ul className="mt-6 space-y-3">
        {resumes.map((resume) => (
          <li key={resume.id} className="card flex flex-wrap items-center justify-between gap-3">
            <Link to={`/GenerateResume/${resume.id}`} className="min-w-0 flex-1 hover:text-cobalt">
              <span className="block truncate font-semibold">{resume.title}</span>
              <span className="text-xs text-muted">Edited {new Date(resume.updatedAt).toLocaleString()}</span>
            </Link>
            <div>
              <button className="btn-ghost" onClick={() => duplicate(resume)}>Duplicate</button>
              <button className="btn-ghost" onClick={() => remove(resume)}>Delete</button>
            </div>
          </li>
        ))}
        {!resumes.length && <li className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted">No resumes yet. Start a blank one or import your old one.</li>}
      </ul>
    </main>
  )
}

export default CreatedResume
