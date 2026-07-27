import { nanoid } from 'nanoid'
import { db, type SixiangDatabase } from '../db/database'
import type { RecoverySnapshot } from '../types'
import { createBackup, restoreBackup } from './backupService'

const timers = new WeakMap<SixiangDatabase, ReturnType<typeof setTimeout>>()

export async function createRecoverySnapshot(reason: RecoverySnapshot['reason'], database: SixiangDatabase = db) {
  const payload = await createBackup(database)
  const snapshot: RecoverySnapshot = {
    id: nanoid(),
    createdAt: new Date().toISOString(),
    reason,
    checksum: payload.checksum,
    payload,
  }
  await database.transaction('rw', database.recoverySnapshots, database.settings, async () => {
    await database.recoverySnapshots.put(snapshot)
    const ordered = await database.recoverySnapshots.orderBy('createdAt').reverse().toArray()
    if (ordered.length > 10) await database.recoverySnapshots.bulkDelete(ordered.slice(10).map((entry) => entry.id))
    const settings = await database.settings.get('backup')
    await database.settings.put({ ...settings, id: 'backup', lastSnapshotAt: snapshot.createdAt })
  })
  return snapshot
}

export function scheduleRecoverySnapshot(database: SixiangDatabase = db) {
  const current = timers.get(database)
  if (current) clearTimeout(current)
  timers.set(database, setTimeout(() => {
    timers.delete(database)
    void createRecoverySnapshot('mutation', database).catch(() => undefined)
  }, 1500))
}

export function listRecoverySnapshots(database: SixiangDatabase = db) {
  return database.recoverySnapshots.orderBy('createdAt').reverse().toArray()
}

export async function restoreRecoverySnapshot(snapshot: RecoverySnapshot, database: SixiangDatabase = db) {
  await restoreBackup(snapshot.payload, database)
}
