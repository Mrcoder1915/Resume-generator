import { Link } from 'react-router-dom'

const points = [
  ['Reads cleanly by software', 'One column, standard headings and real selectable text in the PDF.'],
  ['Matched to the job', 'Paste a job post and see which keywords you cover and which you miss.'],
  ['AI that does not make things up', 'Sharper bullets and summaries from your own facts. You approve every change.'],
]

const Home = () => (
  <main className="mx-auto max-w-5xl px-4 py-16 sm:py-24">
    <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.05] sm:text-6xl">
      A plain resume that <span className="whitespace-nowrap bg-lime px-1">gets read</span>.
    </h1>
    <p className="mt-5 max-w-xl text-lg text-muted">
      Fill in your details, tailor them to the job and download a PDF. No account needed, and your resumes stay in this browser.
    </p>
    <Link to="/CreatedResume" className="btn-primary mt-8 px-5 py-3 text-base">Build my resume</Link>

    <ul className="mt-16 grid gap-4 sm:grid-cols-3">
      {points.map(([title, text]) => (
        <li key={title} className="card">
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="mt-1 text-sm text-muted">{text}</p>
        </li>
      ))}
    </ul>
  </main>
)

export default Home
