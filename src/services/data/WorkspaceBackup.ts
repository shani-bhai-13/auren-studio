import { getDatabase } from '../../database/db'

const BACKUP_FORMAT = 'auren-studio-workspace'
const BACKUP_VERSION = 1
const STORE_NAMES = ['content', 'preferences', 'inquiries'] as const

type BackupPayload = {
  format: typeof BACKUP_FORMAT
  version: number
  exportedAt: string
  data: Record<(typeof STORE_NAMES)[number], unknown[]>
}

function readStore(database: IDBDatabase, storeName: string): Promise<unknown[]> {
  return new Promise((resolve, reject) => {
    const request = database.transaction(storeName, 'readonly').objectStore(storeName).getAll()
    request.onsuccess = () => resolve(request.result as unknown[])
    request.onerror = () => reject(request.error ?? new Error(`Could not export ${storeName}.`))
  })
}

export async function createWorkspaceBackup(): Promise<BackupPayload> {
  const database = await getDatabase()
  const [content, preferences, inquiries] = await Promise.all(STORE_NAMES.map((name) => readStore(database, name)))
  return { format: BACKUP_FORMAT, version: BACKUP_VERSION, exportedAt: new Date().toISOString(), data: { content, preferences, inquiries } }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function validateBackup(value: unknown): BackupPayload {
  if (!isRecord(value) || value.format !== BACKUP_FORMAT || value.version !== BACKUP_VERSION || !isRecord(value.data)) {
    throw new Error('This file is not a supported AUREN Studio backup.')
  }
  for (const storeName of STORE_NAMES) {
    if (!Array.isArray(value.data[storeName])) throw new Error(`Backup is missing the ${storeName} collection.`)
  }
  return value as unknown as BackupPayload
}

export async function restoreWorkspaceBackup(file: File): Promise<{ content: number; preferences: number; inquiries: number }> {
  if (file.size > 20 * 1024 * 1024) throw new Error('Backup file exceeds the 20 MB safety limit.')
  let parsed: unknown
  try { parsed = JSON.parse(await file.text()) } catch { throw new Error('The selected file is not valid JSON.') }
  const backup = validateBackup(parsed)
  const database = await getDatabase()
  const counts = { content: 0, preferences: 0, inquiries: 0 }

  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction([...STORE_NAMES], 'readwrite')
    for (const storeName of STORE_NAMES) {
      const store = transaction.objectStore(storeName)
      for (const item of backup.data[storeName]) {
        if (!isRecord(item)) { transaction.abort(); reject(new Error(`Invalid record in ${storeName}.`)); return }
        const key = storeName === 'preferences' ? item.key : item.id
        if (typeof key !== 'string' || !key) { transaction.abort(); reject(new Error(`A ${storeName} record has no valid identifier.`)); return }
        store.put(item)
        counts[storeName] += 1
      }
    }
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error ?? new Error('Could not restore backup.'))
    transaction.onabort = () => reject(transaction.error ?? new Error('Backup restore was cancelled.'))
  })
  return counts
}
