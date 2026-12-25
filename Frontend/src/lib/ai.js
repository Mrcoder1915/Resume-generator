import { useState } from 'react'
import Api from '../axios/Api'

export const useAi = () => {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const run = async (path, body) => {
    setBusy(true)
    setError('')
    try {
      const { data } = await Api.post(`/ResumeGenerator/ai/${path}`, body, { timeout: 300000 })
      return data
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the server. Is the backend running on port 3001?')
      return null
    } finally {
      setBusy(false)
    }
  }

  return { busy, error, run }
}
