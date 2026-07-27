import { z } from 'zod'
import { RELATION_TYPES } from '../types'

const date = z.string().datetime()
const id = z.string().min(1).max(100)

export const profileSchema = z.object({
  id: z.literal('local'),
  name: z.string().trim().min(1, '请输入你的称呼').max(30),
  bio: z.string().trim().max(120),
  createdAt: date,
  updatedAt: date,
  lastBackupAt: date.optional(),
  changesSinceBackup: z.number().int().nonnegative(),
})

export const domainSchema = z.object({
  id,
  name: z.string().trim().min(1, '请输入领域名称').max(30),
  description: z.string().trim().max(160),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  icon: z.string().min(1).max(10),
  order: z.number().int().nonnegative(),
  createdAt: date,
  updatedAt: date,
})

export const knowledgeSchema = z.object({
  id,
  domainId: id.nullable(),
  title: z.string().trim().min(1, '请输入知识点名称').max(80),
  explanation: z.string().trim().max(2000),
  understanding: z.string().trim().max(4000),
  example: z.string().trim().max(2000),
  source: z.string().trim().max(500),
  order: z.number().int().nonnegative(),
  createdAt: date,
  updatedAt: date,
})

export const supplementSchema = z.object({
  id,
  knowledgeItemId: id,
  content: z.string().trim().min(1, '补充内容不能为空').max(3000),
  createdAt: date,
  updatedAt: date,
})

export const linkSchema = z.object({
  id,
  sourceId: id,
  targetId: id,
  type: z.enum(RELATION_TYPES),
  note: z.string().trim().max(300),
  createdAt: date,
})

const backupContentSchema = z.object({
  exportedAt: date,
  profile: profileSchema.nullable(),
  domains: z.array(domainSchema),
  knowledgeItems: z.array(knowledgeSchema),
  supplements: z.array(supplementSchema),
  links: z.array(linkSchema),
})

export const legacyBackupSchema = backupContentSchema.extend({
  app: z.literal('zhiyu'),
  schemaVersion: z.literal(1),
})

export const backupSchema = backupContentSchema.extend({
  app: z.literal('sixiang'),
  schemaVersion: z.literal(2),
  checksum: z.string().regex(/^[a-f0-9]{64}$/),
})
