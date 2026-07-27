export interface StorageStatus {
  usage: number | null
  quota: number | null
  persisted: boolean | null
}

export async function getStorageStatus(): Promise<StorageStatus> {
  const storage = navigator.storage
  if (!storage) return { usage: null, quota: null, persisted: null }
  const estimate = storage.estimate ? await storage.estimate() : {}
  const persisted = storage.persisted ? await storage.persisted() : null
  return { usage: estimate.usage ?? null, quota: estimate.quota ?? null, persisted }
}

export async function requestPersistentStorage() {
  if (!navigator.storage?.persist) return false
  return navigator.storage.persist()
}
