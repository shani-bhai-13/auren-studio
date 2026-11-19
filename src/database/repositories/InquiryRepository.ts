
import { getDatabase } from '../db'
import type { Inquiry, InquiryStatus, InquiryPriority } from '../../types/inquiry'

const STORE_NAME = 'inquiries'

export const inquiryRepository = {
  async getAll(): Promise<Inquiry[]> {
    const database = await getDatabase()

    return new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readonly')
      const request = transaction.objectStore(STORE_NAME).getAll()

      request.onsuccess = () => {
        const inquiries = request.result as Inquiry[]

        inquiries.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime(),
        )

        resolve(inquiries)
      }

      request.onerror = () => {
        reject(request.error ?? new Error('Could not load inquiries.'))
      }
    })
  },

  async getById(id: string): Promise<Inquiry | undefined> {
    const database = await getDatabase()

    return new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readonly')
      const request = transaction.objectStore(STORE_NAME).get(id)

      request.onsuccess = () => resolve(request.result as Inquiry | undefined)
      request.onerror = () =>
        reject(request.error ?? new Error('Could not find inquiry.'))
    })
  },

  async create(inquiry: Inquiry): Promise<Inquiry> {
    const database = await getDatabase()

    return new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite')
      const request = transaction.objectStore(STORE_NAME).add(inquiry)

      request.onsuccess = () => resolve(inquiry)
      request.onerror = () =>
        reject(request.error ?? new Error('Could not save inquiry.'))
    })
  },

  async updateStatus(
    id: string,
    status: InquiryStatus,
  ): Promise<Inquiry> {
    const database = await getDatabase()

    return new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite')
      const store = transaction.objectStore(STORE_NAME)
      const getRequest = store.get(id)

      getRequest.onsuccess = () => {
        const inquiry = getRequest.result as Inquiry | undefined

        if (!inquiry) {
          reject(new Error('Inquiry was not found.'))
          return
        }

        const updatedInquiry: Inquiry = {
          ...inquiry,
          status,
          updatedAt: new Date().toISOString(),
        }

        const updateRequest = store.put(updatedInquiry)

        updateRequest.onsuccess = () => resolve(updatedInquiry)
        updateRequest.onerror = () =>
          reject(updateRequest.error ?? new Error('Could not update inquiry.'))
      }

      getRequest.onerror = () =>
        reject(getRequest.error ?? new Error('Could not load inquiry.'))
    })
  },

  async updateDetails(
    id: string,
    details: { priority: InquiryPriority; internalNotes: string },
  ): Promise<Inquiry> {
    const database = await getDatabase()

    return new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite')
      const store = transaction.objectStore(STORE_NAME)
      const request = store.get(id)

      request.onsuccess = () => {
        const inquiry = request.result as Inquiry | undefined
        if (!inquiry) {
          reject(new Error('Inquiry was not found.'))
          return
        }

        const updated: Inquiry = {
          ...inquiry,
          priority: details.priority,
          internalNotes: details.internalNotes,
          updatedAt: new Date().toISOString(),
        }
        const updateRequest = store.put(updated)
        updateRequest.onsuccess = () => resolve(updated)
        updateRequest.onerror = () => reject(updateRequest.error ?? new Error('Could not save inquiry details.'))
      }

      request.onerror = () => reject(request.error ?? new Error('Could not load inquiry.'))
    })
  },

  async delete(id: string): Promise<void> {
    const database = await getDatabase()

    return new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite')
      const request = transaction.objectStore(STORE_NAME).delete(id)

      request.onsuccess = () => resolve()
      request.onerror = () =>
        reject(request.error ?? new Error('Could not delete inquiry.'))
    })
  },

  async clear(): Promise<void> {
    const database = await getDatabase()

    return new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite')
      const request = transaction.objectStore(STORE_NAME).clear()

      request.onsuccess = () => resolve()
      request.onerror = () =>
        reject(request.error ?? new Error('Could not clear inquiries.'))
    })
  },
}
