import Dexie, { type EntityTable } from 'dexie'
import type { Domain, KnowledgeItem, KnowledgeLink, Supplement, UserProfile } from '../types'

export class SixiangDatabase extends Dexie {
  profiles!: EntityTable<UserProfile, 'id'>
  domains!: EntityTable<Domain, 'id'>
  knowledgeItems!: EntityTable<KnowledgeItem, 'id'>
  supplements!: EntityTable<Supplement, 'id'>
  links!: EntityTable<KnowledgeLink, 'id'>

  constructor(name = 'sixiang') {
    super(name)
    this.version(1).stores({
      profiles: 'id, updatedAt',
      domains: 'id, &name, order, updatedAt',
      knowledgeItems: 'id, domainId, [domainId+title], order, updatedAt',
      supplements: 'id, knowledgeItemId, createdAt',
      links: 'id, sourceId, targetId, [sourceId+targetId], createdAt',
    })
  }
}

export const db = new SixiangDatabase()
