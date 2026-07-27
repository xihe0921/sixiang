import { afterEach, describe, expect, it } from 'vitest'
import { SixiangDatabase } from '../../src/db/database'
import { writeBackupToDirectory } from '../../src/services/autoBackupService'
import type { UserProfile } from '../../src/types'

const databases: SixiangDatabase[] = []

afterEach(async () => Promise.all(databases.splice(0).map((database) => database.delete())))

describe('外部自动备份', () => {
  it('把完整可校验备份写入固定中文文件名', async () => {
    const database = new SixiangDatabase(`auto-${crypto.randomUUID()}`)
    databases.push(database)
    const now = new Date().toISOString()
    const profile: UserProfile = { id: 'local', name: '测试者', bio: '', createdAt: now, updatedAt: now, changesSinceBackup: 0 }
    await database.profiles.add(profile)
    let filename = ''
    let written = ''
    const handle = {
      async getFileHandle(name: string) {
        filename = name
        return { async createWritable() { return { async write(value: string) { written = value }, async close() {} } } }
      },
    } as unknown as FileSystemDirectoryHandle
    await writeBackupToDirectory(handle, database)
    expect(filename).toBe('思享自动备份.json')
    expect(JSON.parse(written)).toMatchObject({ app: 'sixiang', schemaVersion: 2 })
  })

  it('写入失败时记录错误但不删除主数据', async () => {
    const database = new SixiangDatabase(`auto-${crypto.randomUUID()}`)
    databases.push(database)
    const handle = { async getFileHandle() { throw new Error('permission denied') } } as unknown as FileSystemDirectoryHandle
    await expect(writeBackupToDirectory(handle, database)).rejects.toThrow('permission denied')
    expect(await database.settings.get('backup')).toMatchObject({ lastAutoBackupError: 'permission denied' })
  })
})
