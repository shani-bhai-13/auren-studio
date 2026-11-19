import { inquiryRepository } from '../../database/repositories/InquiryRepository'
import { apiClient, apiConfig } from '../api/ApiClient'
import type {
  CreateInquiryInput,
  Inquiry,
  InquiryStats,
  InquiryStatus,
  InquiryPriority,
} from '../../types/inquiry'

function validateInquiry(input: CreateInquiryInput): void {
  if (!input.name.trim()) throw new Error('Please enter your name.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) throw new Error('Please enter a valid email address.')
  if (!input.projectType.trim()) throw new Error('Please select a project type.')
  if (!input.message.trim()) throw new Error('Please describe your project.')
  if (input.message.trim().length < 20) throw new Error('Please provide at least 20 characters in your project description.')
}

type DataResponse<T> = { data: T }

export const inquiryService = {
  async create(input: CreateInquiryInput): Promise<Inquiry> {
    validateInquiry(input)
    if (apiConfig.isConfigured) {
      const response = await apiClient.post<DataResponse<Inquiry>>('/api/inquiries', {
        name: input.name.trim(), email: input.email.trim().toLowerCase(), company: input.company.trim(),
        projectType: input.projectType.trim(), budget: input.budget.trim(), message: input.message.trim(),
      })
      return response.data
    }
    const now = new Date().toISOString()
    const inquiry: Inquiry = {
      ...input, id: crypto.randomUUID(), name: input.name.trim(), email: input.email.trim().toLowerCase(),
      company: input.company.trim(), message: input.message.trim(), status: 'new', createdAt: now, updatedAt: now,
    }
    return inquiryRepository.create(inquiry)
  },

  async getAll(): Promise<Inquiry[]> {
    if (apiConfig.isConfigured) {
      const response = await apiClient.get<DataResponse<Inquiry[]>>('/api/admin/inquiries?limit=500&page=1')
      return response.data
    }
    return inquiryRepository.getAll()
  },


  async getPage(filters: { page: number; limit: number; search?: string; status?: string; priority?: string }): Promise<{ data: Inquiry[]; total: number }> {
    if (!apiConfig.isConfigured) {
      const all = await inquiryRepository.getAll()
      const query = filters.search?.trim().toLowerCase() ?? ''
      const filtered = all.filter((item) =>
        (!filters.status || item.status === filters.status) &&
        (!filters.priority || (item.priority ?? 'normal') === filters.priority) &&
        (!query || `${item.name} ${item.email} ${item.company} ${item.projectType}`.toLowerCase().includes(query)),
      )
      const start = (filters.page - 1) * filters.limit
      return { data: filtered.slice(start, start + filters.limit), total: filtered.length }
    }
    const query = new URLSearchParams({ page: String(filters.page), limit: String(filters.limit) })
    if (filters.search?.trim()) query.set('search', filters.search.trim())
    if (filters.status) query.set('status', filters.status)
    if (filters.priority) query.set('priority', filters.priority)
    const response = await apiClient.get<{ data: Inquiry[]; pagination: { total: number } }>(`/api/admin/inquiries?${query}`)
    return { data: response.data, total: response.pagination.total }
  },

  async getById(id: string): Promise<Inquiry | undefined> {
    return (await this.getAll()).find((item) => item.id === id)
  },

  async updateStatus(id: string, status: InquiryStatus): Promise<Inquiry> {
    if (apiConfig.isConfigured) {
      const response = await apiClient.patch<DataResponse<Inquiry>>(`/api/admin/inquiries/${encodeURIComponent(id)}`, { status })
      return response.data
    }
    return inquiryRepository.updateStatus(id, status)
  },

  async updateDetails(id: string, details: { priority: InquiryPriority; internalNotes: string }): Promise<Inquiry> {
    if (details.internalNotes.length > 5000) throw new Error('Internal notes must be 5,000 characters or fewer.')
    if (apiConfig.isConfigured) {
      const response = await apiClient.patch<DataResponse<Inquiry>>(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
        priority: details.priority, internalNotes: details.internalNotes.trim(),
      })
      return response.data
    }
    return inquiryRepository.updateDetails(id, { priority: details.priority, internalNotes: details.internalNotes.trim() })
  },

  async delete(id: string): Promise<void> {
    if (apiConfig.isConfigured) {
      await apiClient.delete(`/api/admin/inquiries/${encodeURIComponent(id)}`)
      return
    }
    return inquiryRepository.delete(id)
  },

  async getStats(): Promise<InquiryStats> {
    if (apiConfig.isConfigured) {
      const response = await apiClient.get<DataResponse<InquiryStats>>('/api/admin/inquiries/stats')
      return response.data
    }
    const inquiries = await inquiryRepository.getAll()
    return {
      total: inquiries.length,
      new: inquiries.filter((item) => item.status === 'new').length,
      reviewing: inquiries.filter((item) => item.status === 'reviewing').length,
      accepted: inquiries.filter((item) => item.status === 'accepted').length,
      completed: inquiries.filter((item) => item.status === 'completed').length,
    }
  },
}
