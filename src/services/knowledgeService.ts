import { nanoid } from 'nanoid'
import { domainSchema, knowledgeSchema, linkSchema, supplementSchema } from '../schemas/entities'
import { repository, type Repository } from '../db/repositories'
import type { Domain, KnowledgeItem, KnowledgeLink, RelationType, Supplement } from '../types'
import { scheduleRecoverySnapshot } from './recoveryService'
import { scheduleAutoBackup } from './autoBackupService'

const now = () => new Date().toISOString()
const normalize = (value: string) => value.trim().toLocaleLowerCase('zh-CN')

export class KnowledgeService {
  private repo: Repository

  constructor(repo: Repository = repository) {
    this.repo = repo
  }

  async createDomain(input: Pick<Domain, 'name' | 'description' | 'color' | 'icon'>) {
    const domains = await this.repo.domains.all()
    if (domains.some((domain) => normalize(domain.name) === normalize(input.name))) {
      throw new Error('这个领域名称已经存在。')
    }
    const timestamp = now()
    const domain = domainSchema.parse({
      ...input,
      id: nanoid(),
      order: domains.length,
      createdAt: timestamp,
      updatedAt: timestamp,
    })
    await this.repo.domains.put(domain)
    await this.bumpChanges()
    return domain
  }

  async updateDomain(id: string, input: Pick<Domain, 'name' | 'description' | 'color' | 'icon'>) {
    const current = await this.repo.domains.get(id)
    if (!current) throw new Error('没有找到这个领域。')
    const domains = await this.repo.domains.all()
    if (domains.some((domain) => domain.id !== id && normalize(domain.name) === normalize(input.name))) {
      throw new Error('这个领域名称已经存在。')
    }
    const domain = domainSchema.parse({ ...current, ...input, updatedAt: now() })
    await this.repo.domains.put(domain)
    await this.bumpChanges()
    return domain
  }

  async deleteDomain(id: string) {
    const items = await this.repo.items.byDomain(id)
    const itemIds = new Set(items.map((item) => item.id))
    const links = await this.repo.links.all()
    await this.repo.database.transaction('rw', this.repo.database.tables, async () => {
      await this.repo.database.links.bulkDelete(links.filter((link) => itemIds.has(link.sourceId) || itemIds.has(link.targetId)).map((link) => link.id))
      await this.repo.database.supplements.where('knowledgeItemId').anyOf([...itemIds]).delete()
      await this.repo.database.knowledgeItems.bulkDelete([...itemIds])
      await this.repo.domains.delete(id)
    })
    await this.bumpChanges()
  }

  async saveItem(input: Omit<KnowledgeItem, 'id' | 'order' | 'createdAt' | 'updatedAt'>, id?: string) {
    const items = await this.repo.items.byDomain(input.domainId)
    if (items.some((item) => item.id !== id && normalize(item.title) === normalize(input.title))) {
      throw new Error('当前领域中已经有同名知识点。')
    }
    const current = id ? await this.repo.items.get(id) : undefined
    if (id && !current) throw new Error('没有找到这个知识点。')
    const timestamp = now()
    const item = knowledgeSchema.parse({
      ...current,
      ...input,
      id: id ?? nanoid(),
      order: current?.order ?? items.length,
      createdAt: current?.createdAt ?? timestamp,
      updatedAt: timestamp,
    })
    await this.repo.items.put(item)
    await this.bumpChanges()
    return item
  }

  async deleteItem(id: string) {
    const links = await this.repo.links.all()
    await this.repo.database.transaction('rw', this.repo.database.tables, async () => {
      await this.repo.database.links.bulkDelete(links.filter((link) => link.sourceId === id || link.targetId === id).map((link) => link.id))
      await this.repo.database.supplements.where('knowledgeItemId').equals(id).delete()
      await this.repo.items.delete(id)
    })
    await this.bumpChanges()
  }

  async addSupplement(knowledgeItemId: string, content: string) {
    if (!(await this.repo.items.get(knowledgeItemId))) throw new Error('没有找到这个知识点。')
    const timestamp = now()
    const supplement = supplementSchema.parse({ id: nanoid(), knowledgeItemId, content, createdAt: timestamp, updatedAt: timestamp })
    await this.repo.supplements.put(supplement)
    await this.bumpChanges()
    return supplement
  }

  async updateSupplement(id: string, knowledgeItemId: string, content: string) {
    const current = await this.repo.database.supplements.get(id)
    if (!current) throw new Error('没有找到这条补充。')
    const supplement = supplementSchema.parse({ ...current, knowledgeItemId, content, updatedAt: now() })
    await this.repo.supplements.put(supplement)
    await this.bumpChanges()
    return supplement
  }

  async deleteSupplement(id: string) {
    await this.repo.supplements.delete(id)
    await this.bumpChanges()
  }

  async addLink(sourceId: string, targetId: string, type: RelationType, note = '') {
    if (sourceId === targetId) throw new Error('知识点不能与自己建立关联。')
    const [source, target, links] = await Promise.all([this.repo.items.get(sourceId), this.repo.items.get(targetId), this.repo.links.all()])
    if (!source || !target) throw new Error('关联的知识点不存在。')
    if (links.some((link) => (link.sourceId === sourceId && link.targetId === targetId) || (link.sourceId === targetId && link.targetId === sourceId))) {
      throw new Error('这两个知识点已经存在关系。')
    }
    const link = linkSchema.parse({ id: nanoid(), sourceId, targetId, type, note, createdAt: now() })
    await this.repo.links.put(link)
    await this.bumpChanges()
    return link
  }

  async deleteLink(id: string) {
    await this.repo.links.delete(id)
    await this.bumpChanges()
  }

  private async bumpChanges() {
    const profile = await this.repo.profile.get()
    if (profile) await this.repo.profile.put({ ...profile, updatedAt: now(), changesSinceBackup: profile.changesSinceBackup + 1 })
    scheduleRecoverySnapshot(this.repo.database)
    scheduleAutoBackup(this.repo.database)
  }
}

export const knowledgeService = new KnowledgeService()
export type { Supplement, KnowledgeLink }
