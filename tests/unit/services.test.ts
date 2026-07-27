import { afterEach, describe, expect, it } from 'vitest'
import { SixiangDatabase } from '../../src/db/database'
import { Repository } from '../../src/db/repositories'
import { KnowledgeService } from '../../src/services/knowledgeService'
import { createBackup, parseBackup, restoreBackup } from '../../src/services/backupService'
import { initializeProfile } from '../../src/db/seed'
import { searchKnowledge } from '../../src/services/searchService'
import type { UserProfile } from '../../src/types'

const databases: SixiangDatabase[] = []
const setup = async () => {
  const database = new SixiangDatabase(`test-${crypto.randomUUID()}`)
  databases.push(database)
  const profile: UserProfile = { id: 'local', name: '测试者', bio: '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), changesSinceBackup: 0 }
  await database.profiles.add(profile)
  return { database, service: new KnowledgeService(new Repository(database)) }
}

afterEach(async () => {
  await Promise.all(databases.splice(0).map((database) => database.delete()))
})

describe('知识服务', () => {
  it('拒绝重复领域和自关联', async () => {
    const { service } = await setup()
    const domain = await service.createDomain({ name: '经济学', description: '', color: '#B85C48', icon: '◇' })
    await expect(service.createDomain({ name: ' 经济学 ', description: '', color: '#B85C48', icon: '◇' })).rejects.toThrow('已经存在')
    const item = await service.saveItem({ domainId: domain.id, title: '沉没成本', explanation: '', understanding: '', example: '', source: '' })
    await expect(service.addLink(item.id, item.id, '相关')).rejects.toThrow('不能与自己')
  })

  it('完整备份并恢复数据', async () => {
    const { database, service } = await setup()
    await service.createDomain({ name: '经济学', description: '', color: '#B85C48', icon: '◇' })
    const backup = await createBackup(database)
    await database.domains.clear()
    await restoreBackup(await parseBackup(JSON.stringify(backup)), database)
    expect(await database.domains.count()).toBe(1)
  })

  it('恢复无资料备份时保留当前个人资料', async () => {
    const { database } = await setup()
    const current = await database.profiles.get('local')
    const backup = await createBackup(database)
    await restoreBackup({ ...backup, profile: null }, database)
    expect(await database.profiles.get('local')).toEqual(current)
  })

  it('演示知识均有来源且写作领域通过知识关联接入全局图谱', async () => {
    const database = new SixiangDatabase(`test-${crypto.randomUUID()}`)
    databases.push(database)
    await initializeProfile('测试者', '', true, database)
    const [domains, items, links] = await Promise.all([
      database.domains.toArray(),
      database.knowledgeItems.toArray(),
      database.links.toArray(),
    ])
    expect(items.every((item) => item.source.trim().length > 0)).toBe(true)
    const writing = domains.find((domain) => domain.name === '写作')
    const writingIds = new Set(items.filter((item) => item.domainId === writing?.id).map((item) => item.id))
    expect(links.some((link) => writingIds.has(link.sourceId) !== writingIds.has(link.targetId))).toBe(true)
  })

  it('兼容旧版知语标识并迁移到思享备份格式', async () => {
    const { database } = await setup()
    const legacy = await createBackup(database)
    const raw = JSON.stringify({
      ...legacy,
      app: 'zhiyu',
      schemaVersion: 1,
      checksum: undefined,
    })
    const parsed = await parseBackup(raw)
    expect(parsed.app).toBe('sixiang')
    expect(parsed.schemaVersion).toBe(2)
    expect(parsed.checksum).toMatch(/^[a-f0-9]{64}$/)
  })

  it('完整备份允许知识暂时不属于领域', async () => {
    const { database, service } = await setup()
    await service.saveItem({ domainId: null, title: '待归类理解', explanation: '', understanding: '先记下来', example: '', source: '' })
    const backup = await createBackup(database)
    const parsed = await parseBackup(JSON.stringify(backup))
    expect(parsed.knowledgeItems[0]?.domainId).toBeNull()
  })

  it('拒绝校验和不匹配的新版备份', async () => {
    const { database, service } = await setup()
    await service.saveItem({ domainId: null, title: '原始标题', explanation: '', understanding: '', example: '', source: '' })
    const backup = await createBackup(database)
    backup.knowledgeItems[0]!.title = '损坏标题'
    await expect(parseBackup(JSON.stringify(backup))).rejects.toThrow('校验')
  })

  it('拒绝引用缺失的备份', async () => {
    const raw = JSON.stringify({
      app: 'zhiyu', schemaVersion: 1, exportedAt: new Date().toISOString(), profile: null, domains: [],
      knowledgeItems: [{ id: 'k', domainId: 'missing', title: 'x', explanation: '', understanding: '', example: '', source: '', order: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }],
      supplements: [], links: [],
    })
    await expect(parseBackup(raw)).rejects.toThrow('引用缺失')
  })

  it('标题命中时用个人理解作为摘要而不重复标题', () => {
    const now = '2026-07-27T00:00:00.000Z'
    const results = searchKnowledge('损失厌恶', [{
      id: 'loss', domainId: 'economics', title: '损失厌恶', explanation: '人们对损失反应更强。',
      understanding: '我会先区分真实损失和放弃已有投入的不甘。', example: '', source: '', order: 0, createdAt: now, updatedAt: now,
    }], [{ id: 'economics', name: '行为经济学', description: '', color: '#3F7468', icon: '◇', order: 0, createdAt: now, updatedAt: now }])
    expect(results[0]?.excerpt).toBe('我会先区分真实损失和放弃已有投入的不甘。')
  })
})
