const BASE = 'plainfit.resumes.v1'

// Guests and each signed-in account keep separate lists in this browser.
let owner = null
export const setOwner = (userId) => { owner = userId }
const keyFor = (userId) => (userId ? `${BASE}.u${userId}` : BASE)

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

export const SECTIONS = {
  experience: { title: 'Experience', empty: { role: '', company: '', location: '', start: '', end: '', bullets: '' } },
  projects: { title: 'Projects', empty: { name: '', link: '', bullets: '' } },
  education: { title: 'Education', empty: { school: '', degree: '', location: '', start: '', end: '', details: '' } },
  skills: { title: 'Skills', empty: { category: '', items: '' } },
}

export const TEMPLATES = { classic: 'Classic (serif)', modern: 'Modern', compact: 'Compact' }

export const PAGES = { a4: { label: 'A4', css: 'A4', width: 794, height: 1123 }, letter: { label: 'US Letter', css: 'letter', width: 816, height: 1056 } }

export const newResume = (data = {}) => {
  const resume = {
    id: uid(),
    title: 'Untitled resume',
    template: 'classic',
    page: 'a4',
    updatedAt: Date.now(),
    jobDescription: '',
    analysis: null,
    summary: data.summary || '',
    certifications: data.certifications || '',
    personal: { fullName: '', headline: '', email: '', phone: '', location: '', website: '', linkedin: '', ...data.personal },
  }
  for (const [key, { empty }] of Object.entries(SECTIONS)) {
    resume[key] = (data[key] || []).map((item) => ({ ...empty, ...item, id: uid() }))
  }
  if (data.personal?.fullName) resume.title = `${data.personal.fullName} resume`
  return resume
}

export const loadResumes = (userId = owner) => {
  try {
    const list = JSON.parse(localStorage.getItem(keyFor(userId)))
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

export const storeResumes = (list, userId = owner) => localStorage.setItem(keyFor(userId), JSON.stringify(list))
export const clearResumes = (userId) => localStorage.removeItem(keyFor(userId))

export const saveResume = (resume) => {
  const list = loadResumes()
  const index = list.findIndex((r) => r.id === resume.id)
  if (index === -1) list.unshift(resume)
  else list[index] = resume
  storeResumes(list)
}

export const deleteResume = (id) => storeResumes(loadResumes().filter((r) => r.id !== id))

export const toLines = (text) => (text || '').split('\n').map((l) => l.replace(/^\s*[•\-*]\s*/, '').trim()).filter(Boolean)

export const dates = (item) => [item.start, item.end].filter(Boolean).join(' – ')

const join = (parts, sep = ', ') => parts.filter(Boolean).join(sep)

/* Plain text, for job portals. Contact details are left out when the text goes to the AI. */
export const toText = (r, { contact = true } = {}) => {
  const p = r.personal
  const out = contact ? [p.fullName, p.headline, join([p.email, p.phone, p.location, p.website, p.linkedin], ' | ')] : [p.headline]
  const section = (title, lines) => lines.length && out.push('', title.toUpperCase(), ...lines)
  const bullets = (text) => toLines(text).map((l) => `- ${l}`)

  section('Summary', r.summary ? [r.summary] : [])
  section('Experience', r.experience.flatMap((e) => [join([e.role, e.company, e.location, dates(e)], ' | '), ...bullets(e.bullets)]))
  section('Projects', r.projects.flatMap((e) => [join([e.name, e.link], ' | '), ...bullets(e.bullets)]))
  section('Education', r.education.flatMap((e) => [join([e.degree, e.school, e.location, dates(e)], ' | '), ...bullets(e.details)]))
  section('Skills', r.skills.filter((s) => s.items).map((s) => join([s.category, s.items], ': ')))
  section('Certifications', toLines(r.certifications))
  return out.filter((l, i) => l || out[i - 1]).join('\n').trim()
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const contains = (text, term) => new RegExp(`(?<![a-z0-9])${escape(term.trim().toLowerCase())}(?:s|es)?(?![a-z0-9+#])`).test(text)

/* Scored locally so it updates as you type. Required keywords count double. */
export const scoreKeywords = (resume, keywords) => {
  const text = toText(resume, { contact: false }).toLowerCase()
  const items = keywords.map((k) => ({ ...k, found: [k.term, ...k.aliases].some((t) => t.trim() && contains(text, t)) }))
  const weight = (k) => (k.importance === 'required' ? 2 : 1)
  const total = items.reduce((n, k) => n + weight(k), 0)
  const hit = items.reduce((n, k) => n + (k.found ? weight(k) : 0), 0)
  return { items, score: total ? Math.round((hit / total) * 100) : 0 }
}

export const checklist = (r, pageCount) => {
  const bullets = [...r.experience, ...r.projects].flatMap((e) => toLines(e.bullets))
  const words = r.summary.trim().split(/\s+/).filter(Boolean).length
  return [
    { label: 'Name, email and phone filled in', ok: Boolean(r.personal.fullName && r.personal.email && r.personal.phone) },
    { label: 'Summary of 20–70 words', ok: words >= 20 && words <= 70 },
    { label: 'At least one job or project', ok: r.experience.length + r.projects.length > 0 },
    { label: 'Half of your bullets include a number', ok: bullets.length > 0 && bullets.filter((b) => /\d/.test(b)).length >= bullets.length / 2 },
    { label: 'No bullet longer than 30 words', ok: bullets.length > 0 && bullets.every((b) => b.split(/\s+/).length <= 30) },
    { label: 'Skills listed', ok: r.skills.some((s) => s.items.trim()) },
    { label: 'No [placeholders] left to fill', ok: !/\[[^\]]*\]/.test(toText(r)) },
    { label: 'Two pages or fewer', ok: pageCount <= 2 },
  ]
}
