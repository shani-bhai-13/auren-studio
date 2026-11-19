import { getDatabase } from '../db'
import type { ContentInput, ContentKind, ContentRecord } from '../../types/content'

const STORE = 'content'

export const contentRepository = {
  async getAll(kind?: ContentKind): Promise<ContentRecord[]> {
    const db = await getDatabase()
    return new Promise((resolve, reject) => {
      const request = db.transaction(STORE, 'readonly').objectStore(STORE).getAll()
      request.onsuccess = () => {
        const records = (request.result as ContentRecord[])
          .filter((record) => !kind || record.kind === kind)
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        resolve(records)
      }
      request.onerror = () => reject(request.error ?? new Error('Could not load content.'))
    })
  },
  async save(input: ContentInput, id?: string): Promise<ContentRecord> {
    const db = await getDatabase()
    const now = new Date().toISOString()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite')
      const store = tx.objectStore(STORE)
      const record: ContentRecord = {
        ...input,
        id: id ?? crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      }
      if (id) {
        const get = store.get(id)
        get.onsuccess = () => {
          const previous = get.result as ContentRecord | undefined
          store.put({ ...record, createdAt: previous?.createdAt ?? now })
        }
      } else store.add(record)
      tx.oncomplete = () => resolve(record)
      tx.onerror = () => reject(tx.error ?? new Error('Could not save content.'))
      tx.onabort = () => reject(tx.error ?? new Error('Content save was cancelled.'))
    })
  },
  async remove(id: string): Promise<void> {
    const db = await getDatabase()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite')
      tx.objectStore(STORE).delete(id)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error ?? new Error('Could not delete content.'))
    })
  },
}
