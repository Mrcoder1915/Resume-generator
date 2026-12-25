import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { loadResumes, PAGES, saveResume, TEMPLATES, toText } from '../../lib/resume'
import EditorForm from './EditorForm'
import AtsPanel from './AtsPanel'
import ResumePreview from './ResumePreview'
import { useAuth } from '../../lib/authContext'
import { pushLater } from '../../lib/cloud'

const TABS = { edit: 'Content', ats: 'ATS & job match', preview: 'Preview' }

const Editor = ({ initial }) => {
  const [resume, setResume] = useState(initial)
  const [tab, setTab] = useState('edit')
  const [pageCount, setPageCount] = useState(1)
  const [status, setStatus] = useState('Saved in this browser')
  const { user } = useAuth()

  const update = (change) => setResume((r) => ({ ...change(r), updatedAt: Date.now() }))

  useEffect(() => {
    try {
      saveResume(resume)
      setStatus('Saved in this browser')
      if (user) pushLater(resume, setStatus)
    } catch {
      setStatus('Not saved: browser storage is full or blocked')
    }
  }, [resume, user])

  const downloadPdf = () => {
    // The browser uses the page title as the suggested file name.
    const title = document.title
    document.title = resume.title
    window.print()
    document.title = title
  }

  const backup = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(resume, null, 2)], { type: 'application/json' }))
    const link = Object.assign(document.createElement('a'), { href: url, download: `${resume.title}.json` })
    link.click()
    URL.revokeObjectURL(url)
  }

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(toText(resume))
      setStatus('Plain text copied')
    } catch {
      setStatus('Could not copy. Allow clipboard access.')
    }
  }

  return (
    <main className="print-root">
      <div className="no-print flex flex-wrap items-center gap-2 border-b border-line bg-white px-4 py-2 sm:px-6">
        <Link to="/CreatedResume" className="btn-ghost">← All</Link>
        <input aria-label="Resume name" className="input max-w-56 font-semibold" value={resume.title} onChange={(e) => update((r) => ({ ...r, title: e.target.value }))} />
        <select aria-label="Template" className="input w-auto" value={resume.template} onChange={(e) => update((r) => ({ ...r, template: e.target.value }))}>
          {Object.entries(TEMPLATES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <select aria-label="Paper size" className="input w-auto" value={resume.page} onChange={(e) => update((r) => ({ ...r, page: e.target.value }))}>
          {Object.entries(PAGES).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <span role="status" className="text-xs text-muted">{status} · about {pageCount} page{pageCount > 1 && 's'}</span>
        <div className="ml-auto flex flex-wrap gap-2">
          <button className="btn" onClick={backup}>Backup</button>
          <button className="btn" onClick={copyText}>Copy text</button>
          <button className="btn-primary" onClick={downloadPdf}>Download PDF</button>
        </div>
      </div>

      <div className="print-root lg:grid lg:h-[calc(100vh-7rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="no-print relative overflow-y-auto p-4">
          <div role="tablist" className="mb-4 flex gap-1 rounded-lg border border-line bg-white p-1">
            {Object.entries(TABS).map(([key, label]) => (
              <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)}
                className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium ${key === 'preview' ? 'lg:hidden' : ''} ${tab === key ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>
                {label}
              </button>
            ))}
          </div>
          {/* Kept mounted so pending AI suggestions survive a tab switch. */}
          <div hidden={tab !== 'edit'}><EditorForm resume={resume} update={update} /></div>
          <div hidden={tab !== 'ats'}><AtsPanel resume={resume} update={update} pageCount={pageCount} /></div>
        </div>
        <div className={`print-root overflow-y-auto p-4 lg:block ${tab === 'preview' ? 'block' : 'hidden'}`}>
          <ResumePreview resume={resume} onPageCount={setPageCount} />
        </div>
      </div>
    </main>
  )
}

const GenerateResume = () => {
  const { id } = useParams()
  const initial = loadResumes().find((r) => r.id === id)

  if (!initial) {
    return (
      <main className="p-10 text-center">
        <p>That resume is not saved in this browser.</p>
        <Link to="/CreatedResume" className="btn-primary mt-4">Go to my resumes</Link>
      </main>
    )
  }
  return <Editor key={id} initial={initial} />
}

export default GenerateResume
