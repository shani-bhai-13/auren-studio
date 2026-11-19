
const DATABASE_NAME = 'auren-studio-db'
const DATABASE_VERSION = 2

let databasePromise: Promise<IDBDatabase> | null = null

function openDatabase(): Promise<IDBDatabase> {
  if (typeof window === 'undefined' || !window.indexedDB) {
    return Promise.reject(
      new Error('IndexedDB is not available in this browser.'),
    )
  }

  if (databasePromise) {
    return databasePromise
  }

  databasePromise = new Promise((resolve, reject) => {
    const request = window.indexedDB.open(
      DATABASE_NAME,
      DATABASE_VERSION,
    )

    request.onupgradeneeded = () => {
      const database = request.result

      if (!database.objectStoreNames.contains('content')) {
        const content = database.createObjectStore('content', { keyPath: 'id' })
        content.createIndex('kind', 'kind', { unique: false })
        content.createIndex('slug', 'slug', { unique: false })
        content.createIndex('updatedAt', 'updatedAt', { unique: false })
      }

      if (!database.objectStoreNames.contains('preferences')) {
        database.createObjectStore('preferences', { keyPath: 'key' })
      }

      if (!database.objectStoreNames.contains('inquiries')) {
        const store = database.createObjectStore('inquiries', {
          keyPath: 'id',
        })

        store.createIndex('email', 'email', { unique: false })
        store.createIndex('status', 'status', { unique: false })
        store.createIndex('createdAt', 'createdAt', { unique: false })
      }
    }

    request.onsuccess = () => {
      const database = request.result

      database.onversionchange = () => {
        database.close()
        databasePromise = null
      }

      resolve(database)
    }

    request.onerror = () => {
      databasePromise = null
      reject(request.error ?? new Error('Database could not be opened.'))
    }

    request.onblocked = () => {
      databasePromise = null
      reject(new Error('Database upgrade is blocked by another tab.'))
    }
  })

  return databasePromise
}

export async function getStore(
  storeName: string,
  mode: IDBTransactionMode = 'readonly',
): Promise<IDBObjectStore> {
  const database = await openDatabase()
  const transaction = database.transaction(storeName, mode)

  return transaction.objectStore(storeName)
}

export async function getDatabase(): Promise<IDBDatabase> {
  return openDatabase()
}
