import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Field from '../../components/ui/Field'
import { useAuth } from '../../lib/authContext'

const Account = () => {
  const { user, signIn, signOut } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ userName: '', email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const creating = mode === 'register'

  const attempt = async (action) => {
    setBusy(true)
    setError('')
    try {
      await action()
      navigate('/CreatedResume')
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the server.')
      setBusy(false)
    }
  }

  const submit = (event) => {
    event.preventDefault()
    attempt(() => signIn(mode, form))
  }

  const bind = (key) => ({ value: form[key], onChange: (value) => setForm({ ...form, [key]: value }), required: true })

  if (user) {
    return (
      <main className="mx-auto max-w-sm px-4 py-12">
        <h1 className="text-3xl font-extrabold">Your account</h1>
        <p className="mt-2 text-muted">Signed in as {user.userName}.</p>
        {error && <p role="alert" className="mt-2 text-sm text-warn">{error}</p>}
        <button className="btn mt-4" disabled={busy} onClick={() => attempt(signOut)}>Sign out</button>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-sm px-4 py-12">
      <h1 className="text-3xl font-extrabold">{creating ? 'Create account' : 'Sign in'}</h1>
      <p className="mt-1 text-sm text-muted">Optional. An account keeps your resumes across devices.</p>
      <form className="card mt-5 space-y-3" onSubmit={submit}>
        {creating && <Field label="Name" autoComplete="name" {...bind('userName')} />}
        <Field label="Email" type="email" autoComplete="email" {...bind('email')} />
        <Field label="Password" type="password" minLength={creating ? 8 : undefined} autoComplete={creating ? 'new-password' : 'current-password'} {...bind('password')} />
        {error && <p role="alert" className="text-sm text-warn">{error}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Please wait…' : creating ? 'Create account' : 'Sign in'}</button>
      </form>
      <button className="btn-ghost mt-3" onClick={() => { setMode(creating ? 'login' : 'register'); setError('') }}>
        {creating ? 'I already have an account' : 'Create an account'}
      </button>
    </main>
  )
}

export default Account
