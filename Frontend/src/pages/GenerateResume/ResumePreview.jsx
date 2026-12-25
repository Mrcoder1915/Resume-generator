import { useEffect, useRef, useState } from 'react'
import { dates, PAGES, toLines } from '../../lib/resume'

const MARGIN = 58 // 0.6in

const Bullets = ({ text }) => {
  const lines = toLines(text)
  return lines.length ? <ul>{lines.map((l, i) => <li key={i}>{l}</li>)}</ul> : null
}

const Block = ({ title, show, children }) => (show ? <section><h2>{title}</h2>{children}</section> : null)

const Entry = ({ title, sub, right, bullets }) => (
  <div className="entry">
    <div className="row"><h3>{title}</h3>{right && <span className="dates">{right}</span>}</div>
    {sub && <p>{sub}</p>}
    <Bullets text={bullets} />
  </div>
)

const ResumePreview = ({ resume, onPageCount }) => {
  const frame = useRef(null)
  const paper = useRef(null)
  const [zoom, setZoom] = useState(1)
  const page = PAGES[resume.page] || PAGES.a4
  const p = resume.personal
  const skills = resume.skills.filter((s) => s.items)
  const certs = toLines(resume.certifications)

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      const width = frame.current.clientWidth
      if (width) setZoom(Math.min(1, width / page.width))
      // The hidden mobile preview has no height; keep the last count.
      const height = paper.current.offsetHeight
      if (height) onPageCount(Math.max(1, Math.ceil((height - 2 * MARGIN - 2) / (page.height - 2 * MARGIN))))
    })
    observer.observe(frame.current)
    observer.observe(paper.current)
    return () => observer.disconnect()
  }, [page, onPageCount])

  return (
    <div ref={frame} className="print-root">
      <style>{`@page { size: ${page.css}; margin: 0.6in; }`}</style>
      <article ref={paper} className={`paper ${resume.template} mx-auto shadow-lg`} style={{ width: page.width, minHeight: page.height, zoom }}>
        <header>
          <h1>{p.fullName || 'Your Name'}</h1>
          {p.headline && <p className="headline">{p.headline}</p>}
          <p className="contact">{[p.email, p.phone, p.location, p.linkedin, p.website].filter(Boolean).join('  |  ')}</p>
        </header>
        <Block title="Summary" show={resume.summary}><p>{resume.summary}</p></Block>
        <Block title="Experience" show={resume.experience.length}>
          {resume.experience.map((e) => <Entry key={e.id} title={e.role} sub={[e.company, e.location].filter(Boolean).join(', ')} right={dates(e)} bullets={e.bullets} />)}
        </Block>
        <Block title="Projects" show={resume.projects.length}>
          {resume.projects.map((e) => <Entry key={e.id} title={e.name} sub={e.link} bullets={e.bullets} />)}
        </Block>
        <Block title="Education" show={resume.education.length}>
          {resume.education.map((e) => <Entry key={e.id} title={e.degree} sub={[e.school, e.location].filter(Boolean).join(', ')} right={dates(e)} bullets={e.details} />)}
        </Block>
        <Block title="Skills" show={skills.length}>
          {skills.map((s) => <p key={s.id}>{s.category && <strong>{s.category}: </strong>}{s.items}</p>)}
        </Block>
        <Block title="Certifications" show={certs.length}><Bullets text={resume.certifications} /></Block>
      </article>
    </div>
  )
}

export default ResumePreview
