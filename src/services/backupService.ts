import { backupSchema } from '../schemas/entities'
import { db, type SixiangDatabase } from '../db/database'
import type { ZhiyuBackup } from '../types'

export const SCHEMA_VERSION = 1

export async function createBackup(database: SixiangDatabase = db): Promise<ZhiyuBackup> {
  const [profile, domains, knowledgeItems, supplements, links] = await Promise.all([
    database.profiles.get('local'),
    database.domains.orderBy('order').toArray(),
    database.knowledgeItems.orderBy('id').toArray(),
    database.supplements.orderBy('id').toArray(),
    database.links.orderBy('id').toArray(),
  ])
  return {
    app: 'zhiyu',
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    profile: profile ?? null,
    domains,
    knowledgeItems,
    supplements,
    links,
  }
}

export function parseBackup(raw: string): ZhiyuBackup {
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    throw new Error('备份文件不是有效的 JSON。')
  }
  const parsed = backupSchema.safeParse(value)
  if (!parsed.success) throw new Error('备份文件格式不正确。')
  if (parsed.data.schemaVersion > SCHEMA_VERSION) {
    throw new Error('这个备份来自更新版本的思享，当前版本暂时无法恢复。')
  }
  const domainIds = new Set(parsed.data.domains.map((domain) => domain.id))
  const itemIds = new Set(parsed.data.knowledgeItems.map((item) => item.id))
  if (parsed.data.knowledgeItems.some((item) => !domainIds.has(item.domainId))
    || parsed.data.supplements.some((value) => !itemIds.has(value.knowledgeItemId))
    || parsed.data.links.some((link) => !itemIds.has(link.sourceId) || !itemIds.has(link.targetId) || link.sourceId === link.targetId)) {
    throw new Error('备份中的部分知识引用缺失，无法安全恢复。')
  }
  return parsed.data
}

export async function restoreBackup(backup: ZhiyuBackup, database: SixiangDatabase = db) {
  await database.transaction('rw', database.tables, async () => {
    const currentProfile = await database.profiles.get('local')
    await Promise.all(database.tables.map((table) => table.clear()))
    const profile = backup.profile
      ? { ...backup.profile, lastBackupAt: new Date().toISOString(), changesSinceBackup: 0 }
      : currentProfile
    if (profile) await database.profiles.add(profile)
    await database.domains.bulkAdd(backup.domains)
    await database.knowledgeItems.bulkAdd(backup.knowledgeItems)
    await database.supplements.bulkAdd(backup.supplements)
    await database.links.bulkAdd(backup.links)
  })
}

export function downloadBackup(backup: ZhiyuBackup) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 13).replace('T', '-')
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `zhiyu-backup-${stamp}.json`
  anchor.click()
  URL.revokeObjectURL(url)
}
