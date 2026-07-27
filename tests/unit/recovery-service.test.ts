import { afterEach, describe, expect, it } from 'vitest'
import { SixiangDatabase } from '../../src/db/database'
import { createRecoverySnapshot, listRecoverySnapshots, restoreRecoverySnapshot } from '../../src/services/recoveryService'
import type { UserProfile } from '../../src/types'

const databases: SixiangDatabase[] = []
const setup = async () => {
  const database = new SixiangDatabase(`recovery-${crypto.randomUUID()}`)
  databases.push(database)
  const now = new Date().toISOString()
  const profile: UserProfile = { id: 'local', name: '测试者', bio: '', createdAt: now, updatedAt: now, changesSinceBackup: 0 }
  await database.profiles.add(profile)
  return database
}

afterEach(async () => Promise.all(databases.splice(0).map((database) => database.delete())))

describe('浏览器内恢复快照', () => {
  it('只保留最近十份完整快照', async () => {
    const database = await setup()
    for (let index = 0; index < 11; index += 1) await createRecoverySnapshot('mutation', database)
    expect(await database.recoverySnapshots.count()).toBe(10)
  })

  it('恢复快照时保留备份设置并回到快照数据', async () => {
    const database = await setup()
    await database.domains.add({ id: 'd1', name: '原领域', description: '', color: '#B85C48', icon: '◇', order: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() })
    const snapshot = await createRecoverySnapshot('before-reset', database)
    await database.settings.put({ id: 'backup', lastAutoBackupAt: new Date().toISOString() })
    await database.domains.clear()
    await restoreRecoverySnapshot(snapshot, database)
    expect(await database.domains.get('d1')).toBeDefined()
    expect(await database.settings.get('backup')).toBeDefined()
  })

  it('按时间倒序列出快照', async () => {
    const database = await setup()
    await createRecoverySnapshot('mutation', database)
    const snapshots = await listRecoverySnapshots(database)
    expect(snapshots).toHaveLength(1)
    expect(snapshots[0]?.reason).toBe('mutation')
  })
})
