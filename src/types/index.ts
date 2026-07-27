export type ISODate = string

export interface UserProfile {
  id: 'local'
  name: string
  bio: string
  createdAt: ISODate
  updatedAt: ISODate
  lastBackupAt?: ISODate
  changesSinceBackup: number
}

export interface Domain {
  id: string
  name: string
  description: string
  color: string
  icon: string
  order: number
  createdAt: ISODate
  updatedAt: ISODate
}

export interface KnowledgeItem {
  id: string
  domainId: string | null
  title: string
  explanation: string
  understanding: string
  example: string
  source: string
  order: number
  createdAt: ISODate
  updatedAt: ISODate
}

export interface Supplement {
  id: string
  knowledgeItemId: string
  content: string
  createdAt: ISODate
  updatedAt: ISODate
}

export const RELATION_TYPES = ['相关', '前置', '对比', '因果', '应用'] as const
export type RelationType = (typeof RELATION_TYPES)[number]

export interface KnowledgeLink {
  id: string
  sourceId: string
  targetId: string
  type: RelationType
  note: string
  createdAt: ISODate
}

export interface SixiangBackup {
  app: 'sixiang'
  schemaVersion: 2
  checksum: string
  exportedAt: ISODate
  profile: UserProfile | null
  domains: Domain[]
  knowledgeItems: KnowledgeItem[]
  supplements: Supplement[]
  links: KnowledgeLink[]
}

export type ZhiyuBackup = SixiangBackup

export interface BackupSettings {
  id: 'backup'
  directoryHandle?: FileSystemDirectoryHandle
  lastAutoBackupAt?: ISODate
  lastAutoBackupError?: string
  lastSnapshotAt?: ISODate
}

export interface RecoverySnapshot {
  id: string
  createdAt: ISODate
  reason: 'mutation' | 'before-restore' | 'before-reset'
  checksum: string
  payload: SixiangBackup
}

export interface KnowledgeSnapshot {
  profile: UserProfile | null
  domains: Domain[]
  items: KnowledgeItem[]
  supplements: Supplement[]
  links: KnowledgeLink[]
}
