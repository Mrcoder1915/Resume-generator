import { useEffect, useState } from 'react'
import Api from '../axios/Api'
import { AuthContext } from './authContext'
import { syncAll } from './cloud'
import { clearResumes, loadResumes, setOwner, storeResumes } from './resume'

const CACHE = 'plainfit.user'

const cachedUser = () => {
  try {
    return JSON.parse(localStorage.getItem(CACHE))
  } catch {
    return null
  }
}

const trySync = async (userId) => {
  try {
    await syncAll(userId)
    return ''
  } catch (error) {
    return error.response?.data?.message || 'Could not sync with your account. Your changes are kept in this browser.'
  }
}

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)
  const [syncError, setSyncError] = useState('')

  const enter = async (next) => {
    setOwner(next?.id ?? null)
    if (next) localStorage.setItem(CACHE, JSON.stringify(next))
    else localStorage.removeItem(CACHE)
    setSyncError(next ? await trySync(next.id) : '')
    setUser(next)
  }

  useEffect(() => {
    Api.get('/ResumeGenerator/session', { timeout: 5000 })
      .then(({ data }) => enter(data.user))
      // Server unreachable: keep showing the account's browser copy.
      .catch(() => enter(cachedUser()))
      .finally(() => setReady(true))
  }, [])

  const signIn = async (path, form) => {
    const { data } = await Api.post(`/ResumeGenerator/${path}`, form)
    const guest = loadResumes(null)
    if (guest.length && window.confirm(`Move ${guest.length} resume(s) saved in this browser into your account?`)) {
      storeResumes([...guest, ...loadResumes(data.user.id)], data.user.id)
      clearResumes(null)
    }
    await enter(data.user)
  }

  const signOut = async () => {
    const problem = await trySync(user.id)
    await Api.post('/ResumeGenerator/logout')
    // Remove the browser copy (shared computers), but only once the server has everything.
    if (!problem) clearResumes(user.id)
    await enter(null)
  }

  if (!ready) return <p className="p-10 text-center text-muted">Loading…</p>
  return <AuthContext.Provider value={{ user, syncError, signIn, signOut }}>{children}</AuthContext.Provider>
}

export default AuthProvider
