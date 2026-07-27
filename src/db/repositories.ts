import { db, type SixiangDatabase } from './database'
import type { Domain, KnowledgeItem, KnowledgeLink, KnowledgeSnapshot, Supplement, UserProfile } from '../types'

export class Repository {
  public database: SixiangDatabase

  constructor(database: SixiangDatabase = db) {
    this.database = database
  }

  profile = {
    get: () => this.database.profiles.get('local'),
    put: (value: UserProfile) => this.database.profiles.put(value),
  }

  domains = {
    all: () => this.database.domains.orderBy('order').toArray(),
    get: (id: string) => this.database.domains.get(id),
    put: (value: Domain) => this.database.domains.put(value),
    delete: (id: string) => this.database.domains.delete(id),
  }

  items = {
    all: () => this.database.knowledgeItems.toArray(),
    byDomain: (domainId: string | null) => domainId === null
      ? this.database.knowledgeItems.filter((item) => item.domainId === null).sortBy('order')
      : this.database.knowledgeItems.where('domainId').equals(domainId).sortBy('order'),
    unclassified: () => this.database.knowledgeItems.filter((item) => item.domainId === null).sortBy('updatedAt'),
    get: (id: string) => this.database.knowledgeItems.get(id),
    put: (value: KnowledgeItem) => this.database.knowledgeItems.put(value),
    delete: (id: string) => this.database.knowledgeItems.delete(id),
  }

  supplements = {
    byItem: (knowledgeItemId: string) => this.database.supplements.where('knowledgeItemId').equals(knowledgeItemId).sortBy('createdAt'),
    put: (value: Supplement) => this.database.supplements.put(value),
    delete: (id: string) => this.database.supplements.delete(id),
  }

  links = {
    all: () => this.database.links.toArray(),
    put: (value: KnowledgeLink) => this.database.links.put(value),
    delete: (id: string) => this.database.links.delete(id),
  }

  async snapshot(): Promise<KnowledgeSnapshot> {
    const [profile, domains, items, supplements, links] = await Promise.all([
      this.profile.get(),
      this.domains.all(),
      this.items.all(),
      this.database.supplements.toArray(),
      this.links.all(),
    ])
    return { profile: profile ?? null, domains, items, supplements, links }
  }
}

export const repository = new Repository()
