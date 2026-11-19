import { getDatabase } from '../db'

type PreferenceRecord<T> = { key: string; value: T; updatedAt: string }

export const preferenceRepository = {
  async get<T>(key: string, fallback: T): Promise<T> {
    const db = await getDatabase()
    return new Promise((resolve, reject) => {
      const request = db.transaction('preferences', 'readonly').objectStore('preferences').get(key)
      request.onsuccess = () => resolve((request.result as PreferenceRecord<T> | undefined)?.value ?? fallback)
      request.onerror = () => reject(request.error ?? new Error('Could not load preference.'))
    })
  },
  async set<T>(key: string, value: T): Promise<void> {
    const db = await getDatabase()
    return new Promise((resolve, reject) => {
      const tx = db.transaction('preferences', 'readwrite')
      tx.objectStore('preferences').put({ key, value, updatedAt: new Date().toISOString() })
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error ?? new Error('Could not save preference.'))
    })
  },
}
