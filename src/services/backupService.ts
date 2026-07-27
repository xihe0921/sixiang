import { backupSchema, legacyBackupSchema } from '../schemas/entities'
import { db, type SixiangDatabase } from '../db/database'
import type { SixiangBackup } from '../types'

export const SCHEMA_VERSION = 2

type BackupContent = Omit<SixiangBackup, 'app' | 'schemaVersion' | 'checksum'>

const canonicalContent = (value: BackupContent) => JSON.stringify({
  exportedAt: value.exportedAt,
  profile: value.profile,
  domains: value.domains,
  knowledgeItems: value.knowledgeItems,
  supplements: value.supplements,
  links: value.links,
})

export async function computeBackupChecksum(value: BackupContent) {
  const bytes = new TextEncoder().encode(canonicalContent(value))
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

export async function createBackup(database: SixiangDatabase = db): Promise<SixiangBackup> {
  const [profile, domains, knowledgeItems, supplements, links] = await Promise.all([
    database.profiles.get('local'),
    database.domains.orderBy('order').toArray(),
    database.knowledgeItems.orderBy('id').toArray(),
    database.supplements.orderBy('id').toArray(),
    database.links.orderBy('id').toArray(),
  ])
  const content: BackupContent = {
    exportedAt: new Date().toISOString(),
    profile: profile ?? null,
    domains,
    knowledgeItems,
    supplements,
    links,
  }
  return { app: 'sixiang', schemaVersion: 2, checksum: await computeBackupChecksum(content), ...content }
}

export async function parseBackup(raw: string): Promise<SixiangBackup> {
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    throw new Error('备份文件不是有效的 JSON。')
  }
  const current = backupSchema.safeParse(value)
  const legacy = legacyBackupSchema.safeParse(value)
  if (!current.success && !legacy.success) throw new Error('备份文件格式不正确。')
  const source = current.success ? current.data : legacy.success ? legacy.data : null
  if (!source) throw new Error('备份文件格式不正确。')
  const content: BackupContent = {
    exportedAt: source.exportedAt,
    profile: source.profile,
    domains: source.domains,
    knowledgeItems: source.knowledgeItems,
    supplements: source.supplements,
    links: source.links,
  }
  const checksum = await computeBackupChecksum(content)
  if (current.success && checksum !== current.data.checksum) throw new Error('备份校验失败，文件可能已损坏。')
  const normalized: SixiangBackup = { app: 'sixiang', schemaVersion: 2, checksum, ...content }
  const domainIds = new Set(normalized.domains.map((domain) => domain.id))
  const itemIds = new Set(normalized.knowledgeItems.map((item) => item.id))
  if (normalized.knowledgeItems.some((item) => item.domainId !== null && !domainIds.has(item.domainId))
    || normalized.supplements.some((entry) => !itemIds.has(entry.knowledgeItemId))
    || normalized.links.some((link) => !itemIds.has(link.sourceId) || !itemIds.has(link.targetId) || link.sourceId === link.targetId)) {
    throw new Error('备份中的部分知识引用缺失，无法安全恢复。')
  }
  return normalized
}

export async function restoreBackup(backup: SixiangBackup, database: SixiangDatabase = db) {
  await database.transaction('rw', database.profiles, database.domains, database.knowledgeItems, database.supplements, database.links, async () => {
    const currentProfile = await database.profiles.get('local')
    await Promise.all([
      database.profiles.clear(),
      database.domains.clear(),
      database.knowledgeItems.clear(),
      database.supplements.clear(),
      database.links.clear(),
    ])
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

export function downloadBackup(backup: SixiangBackup) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 13).replace('T', '-')
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `sixiang-backup-${stamp}.json`
  anchor.click()
  URL.revokeObjectURL(url)
}
