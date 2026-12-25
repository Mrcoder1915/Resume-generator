/* Newest copy wins. A deletion wins over any copy edited before it. */
export const mergeResumes = (local, remote, deleted) => {
  const merged = new Map(local.map((r) => [r.id, r]))
  for (const { id, deletedAt } of deleted) {
    if (merged.get(id)?.updatedAt <= deletedAt) merged.delete(id)
  }
  const onServer = new Map(remote.map((r) => [r.id, r.updatedAt]))
  for (const r of remote) {
    if (!merged.has(r.id) || r.updatedAt > merged.get(r.id).updatedAt) merged.set(r.id, r)
  }
  const list = [...merged.values()].sort((a, b) => b.updatedAt - a.updatedAt)
  return { list, toPush: list.filter((r) => !(onServer.get(r.id) >= r.updatedAt)) }
}
