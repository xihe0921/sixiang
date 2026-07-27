import { db, type SixiangDatabase } from '../db/database'
import { createBackup } from './backupService'

type PermissionCapableHandle = FileSystemDirectoryHandle & {
  queryPermission?: (options: { mode: 'readwrite' }) => Promise<PermissionState>
  requestPermission?: (options: { mode: 'readwrite' }) => Promise<PermissionState>
}

type DirectoryPickerWindow = Window & {
  showDirectoryPicker?: (options?: { mode?: 'readwrite' }) => Promise<FileSystemDirectoryHandle>
}

const timers = new WeakMap<SixiangDatabase, ReturnType<typeof setTimeout>>()

export function supportsAutomaticFolderBackup() {
  return typeof window !== 'undefined' && typeof (window as DirectoryPickerWindow).showDirectoryPicker === 'function'
}

export async function writeBackupToDirectory(handle: FileSystemDirectoryHandle, database: SixiangDatabase = db) {
  try {
    const backup = await createBackup(database)
    const fileHandle = await handle.getFileHandle('思享自动备份.json', { create: true })
    const writable = await fileHandle.createWritable()
    await writable.write(JSON.stringify(backup, null, 2))
    await writable.close()
    const now = new Date().toISOString()
    const settings = await database.settings.get('backup')
    await database.settings.put({ ...settings, id: 'backup', lastAutoBackupAt: now, lastAutoBackupError: undefined })
    return now
  } catch (reason) {
    const message = reason instanceof Error ? reason.message : '自动备份失败'
    const settings = await database.settings.get('backup')
    await database.settings.put({ ...settings, id: 'backup', lastAutoBackupError: message })
    throw reason
  }
}

export async function connectBackupDirectory(database: SixiangDatabase = db) {
  const picker = (window as DirectoryPickerWindow).showDirectoryPicker
  if (!picker) throw new Error('当前浏览器不支持自动备份文件夹。')
  const handle = await picker({ mode: 'readwrite' })
  await database.settings.put({ ...(await database.settings.get('backup')), id: 'backup', directoryHandle: handle })
  await writeBackupToDirectory(handle, database)
  return handle
}

export async function runAutoBackup(database: SixiangDatabase = db) {
  const settings = await database.settings.get('backup')
  const handle = settings?.directoryHandle as PermissionCapableHandle | undefined
  if (!handle) return false
  const permission = handle.queryPermission ? await handle.queryPermission({ mode: 'readwrite' }) : 'granted'
  if (permission !== 'granted') {
    await database.settings.put({ ...settings, id: 'backup', lastAutoBackupError: '需要重新连接备份文件夹。' })
    return false
  }
  await writeBackupToDirectory(handle, database)
  return true
}

export function scheduleAutoBackup(database: SixiangDatabase = db) {
  const current = timers.get(database)
  if (current) clearTimeout(current)
  timers.set(database, setTimeout(() => {
    timers.delete(database)
    void runAutoBackup(database).catch(() => undefined)
  }, 2000))
}
