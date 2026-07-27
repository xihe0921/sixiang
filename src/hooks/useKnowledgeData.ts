import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/database'

export function useKnowledgeData() {
  const data = useLiveQuery(async () => {
    const [profile, domains, items, supplements, links] = await Promise.all([
      db.profiles.get('local'),
      db.domains.orderBy('order').toArray(),
      db.knowledgeItems.toArray(),
      db.supplements.toArray(),
      db.links.toArray(),
    ])
    return { profile: profile ?? null, domains, items, supplements, links }
  })
  return data
}
