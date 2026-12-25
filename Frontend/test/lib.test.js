import test from 'node:test'
import assert from 'node:assert'
import { newResume, scoreKeywords, toText } from '../src/lib/resume.js'
import { mergeResumes } from '../src/lib/sync.js'

const keyword = (term, importance = 'required', aliases = []) => ({ term, importance, aliases })

test('keywords match whole terms only', () => {
  const resume = newResume({ skills: [{ items: 'JavaScript, C++, REST APIs' }] })
  const { items } = scoreKeywords(resume, ['Java', 'JavaScript', 'C', 'C++', 'REST API'].map((t) => keyword(t)))
  assert.deepStrictEqual(items.filter((k) => k.found).map((k) => k.term), ['JavaScript', 'C++', 'REST API'])
})

test('required keywords count double and aliases count', () => {
  const resume = newResume({ skills: [{ items: 'JS' }] })
  assert.strictEqual(scoreKeywords(resume, [keyword('JavaScript', 'required', ['JS']), keyword('Go', 'preferred')]).score, 67)
})

test('text for the AI leaves out contact details', () => {
  const resume = newResume({ personal: { fullName: 'A B', email: 'a@b.co', phone: '123' }, summary: 'Hello' })
  assert.doesNotMatch(toText(resume, { contact: false }), /A B|a@b\.co|123/)
  assert.match(toText(resume), /a@b\.co/)
})

test('sync keeps the newest copy and respects deletions', () => {
  const r = (id, updatedAt, from) => ({ id, updatedAt, from })
  const { list, toPush } = mergeResumes(
    [r('same', 1, 'local'), r('newer', 5, 'local'), r('gone', 1, 'local'), r('revived', 9, 'local'), r('only', 2, 'local')],
    [r('same', 1, 'server'), r('newer', 3, 'server'), r('other', 4, 'server')],
    [{ id: 'gone', deletedAt: 2 }, { id: 'revived', deletedAt: 8 }],
  )
  assert.deepStrictEqual(list.map((x) => x.id), ['revived', 'newer', 'other', 'only', 'same'])
  assert.deepStrictEqual(toPush.map((x) => x.id), ['revived', 'newer', 'only'])
})
