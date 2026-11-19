import { apiClient, apiConfig } from '../api/ApiClient'
import { inquiryService } from '../inquiries/InquiryService'
import type { Inquiry } from '../../types/inquiry'

export type StudioContact = { name: string; email: string; company: string; count: number; latest: string; latest_status?: string }
type DataResponse<T> = { data: T }

export const contactService = {
  async getAll(search = ''): Promise<StudioContact[]> {
    if (apiConfig.isConfigured) {
      const query = new URLSearchParams()
      if (search.trim()) query.set('search', search.trim())
      const response = await apiClient.get<DataResponse<StudioContact[]>>(`/api/admin/contacts${query.toString() ? `?${query}` : ''}`)
      return response.data
    }
    const inquiries: Inquiry[] = await inquiryService.getAll()
    const unique = new Map<string, StudioContact>()
    inquiries.forEach((item) => {
      const key = item.email.toLowerCase()
      const current = unique.get(key)
      if (current) {
        current.count += 1
        if (item.createdAt > current.latest) current.latest = item.createdAt
        if (!current.company && item.company) current.company = item.company
      } else unique.set(key, { name: item.name, email: item.email, company: item.company, count: 1, latest: item.createdAt, latest_status: item.status })
    })
    const query = search.trim().toLowerCase()
    return [...unique.values()].filter((item) => !query || `${item.name} ${item.email} ${item.company}`.toLowerCase().includes(query)).sort((a, b) => b.latest.localeCompare(a.latest))
  },
}
