import Api from '../axios/Api'
import { loadResumes, storeResumes } from './resume'
import { mergeResumes } from './sync'

const URL = '/ResumeGenerator/resumes'
const timers = new Map()

const push = (resume) => Api.put(`${URL}/${resume.id}`, resume)

// Waits for a pause in typing. Timers live here so leaving the editor does not cancel a save.
export const pushLater = (resume, onStatus = () => {}) => {
  clearTimeout(timers.get(resume.id))
  timers.set(resume.id, setTimeout(async () => {
    try {
      await push(resume)
      onStatus('Saved to your account')
    } catch (error) {
      onStatus(error.response?.data?.message || 'Saved in this browser. Will sync when the server is reachable.')
    }
  }, 1000))
}

export const removeRemote = async (id) => {
  clearTimeout(timers.get(id))
  await Api.delete(`${URL}/${id}`)
}

export const syncAll = async (userId) => {
  const { data } = await Api.get(URL)
  const { list, toPush } = mergeResumes(loadResumes(userId), data.resumes, data.deleted)
  storeResumes(list, userId)
  for (const resume of toPush) await push(resume)
}
