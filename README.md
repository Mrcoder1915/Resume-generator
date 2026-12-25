# Plainfit: ATS resume builder with AI help

Build a clean resume that applicant tracking systems can read, match it to a job post, and download it as a PDF. It works without an account, and the AI features can run for free on your own computer.

![Resume editor with live preview](docs/screenshots/editor.png)

## Screenshots

### Job post matching and ATS checklist

![Keyword coverage, suggested edits and ATS checklist](docs/screenshots/job-match.png)

### Landing page

![Landing page](docs/screenshots/home.png)

### Resume list

![List of saved resumes](docs/screenshots/my-resumes.png)

### Mobile

<img src="docs/screenshots/mobile.png" alt="Resume preview on a phone" width="300">

## Features

- **Live preview** with three single-column templates, in A4 or US Letter
- **ATS-friendly export:** PDF with real, selectable text, plus plain-text copy
- **Job matching:** keyword coverage that updates as you type, and suggested edits
- **ATS checklist** for contact details, summary length, measurable bullets and page count
- **AI writing help:** import a pasted resume, suggest summaries and improve bullet points. Changes to an existing resume are applied only when you accept them
- **Guest mode or accounts:** resumes stay in the browser, and signing in syncs them across devices
- **Backup and restore** as JSON

## Tech stack

| Part | Tools |
|---|---|
| Frontend | React 19, React Router, Tailwind CSS 4, Vite |
| Backend | Node.js, Express |
| Database | MySQL or MariaDB |
| Auth | JWT in httpOnly cookies, bcrypt |
| AI | Ollama (local), Cerebras or Claude |
| Tests | Node's built-in test runner |

## How it works

- **One AI interface, three providers.** Each feature asks for JSON matching a schema, so the provider can be changed with one setting.
- **The keyword score is calculated in the browser.** The AI only extracts keywords from the job post, so the score updates instantly and costs nothing to recalculate.
- **Sync that respects deletions.** The newest edit wins, and deleted resumes are remembered so another device does not upload them again.

## Getting started

### Requirements

- Node.js 20 or newer
- MySQL or MariaDB (XAMPP works), needed only for accounts
- For AI features only: Ollama (free, runs locally), or a Cerebras or Claude API key

### Setup

```bash
git clone https://github.com/Mrcoder1915/Resume-generator.git
cd Resume-generator
npm run setup   # installs packages, creates Backend/.env and the database tables
npm run dev     # http://localhost:5173
```

Start MySQL before `npm run setup` if you want accounts.

### Turn on AI

Choose one and set it in `Backend/.env`:

| Provider | What to do |
|---|---|
| Ollama (free, local) | Install [Ollama](https://ollama.com/download), run `ollama pull qwen3.5:4b`, then set `AI_PROVIDER=ollama` |
| Cerebras | Set `CEREBRAS_API_KEY=...` |
| Claude | Set `ANTHROPIC_API_KEY=...` |

Small local models can embellish, so read suggestions before accepting them.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | API on :3001 and website on :5173, reloading on changes |
| `npm test` | Backend and frontend tests. Account tests use a temporary `plainfit_test` database and are skipped if MySQL is off |
| `npm run lint` | Lint the frontend |
| `npm run build` then `npm start` | Production build, served by the API on :3001 |

## Project structure

```
Backend/    Express API: auth, resume sync, AI providers, tests
Frontend/   React app: editor, preview, job matching
docs/       Screenshots
scripts/    Development runner
```

## Before putting it online

- Serve it over HTTPS.
- Set `AI_REQUIRES_LOGIN=true`. Sign-up is open, so also set a spend limit with a paid AI provider.
- Set `CLIENT_ORIGIN` to your site address, and `HOST=0.0.0.0` unless a reverse proxy runs on the same machine.
- Give MySQL a real password (`DB_PASSWORD`).
- Behind a reverse proxy, configure Express `trust proxy`, or all visitors share one rate limit.

All settings are listed in [`Backend/.env.example`](Backend/.env.example).

## Data and privacy

- Guest resumes stay in the browser. Signed-in resumes are also stored in the MySQL database.
- AI features send resume or job-post text to the provider you choose. With Ollama it stays on your computer.

## Not included yet

Password reset, account deletion and Word (.docx) export.

*The people and companies in the screenshots are made up.*
