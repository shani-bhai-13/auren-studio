import { apiClient, apiConfig } from '../api/ApiClient'
import { inquiryService } from '../inquiries/InquiryService'
import type { Inquiry } from '../../types/inquiry'

export type AnalyticsData = { daily: { date: string; count: number }[]; statuses: { status: string; count: number }[]; totals: { total: number; last30Days: number; last7Days: number } }

export const analyticsService = {
  async get(): Promise<AnalyticsData> {
    if (apiConfig.isConfigured) {
      const response = await apiClient.get<{ data: AnalyticsData }>('/api/admin/analytics')
      return response.data
    }
    const inquiries = await inquiryService.getAll()
    const dates = Array.from({ length: 14 }, (_, index) => {
      const date = new Date(); date.setHours(0, 0, 0, 0); date.setDate(date.getDate() - (13 - index))
      return date
    })
    const daily = dates.map((date) => ({ date: date.toISOString().slice(0, 10), count: inquiries.filter((item: Inquiry) => new Date(item.createdAt).toDateString() === date.toDateString()).length }))
    const statuses = ['new', 'reviewing', 'accepted', 'completed', 'archived'].map((status) => ({ status, count: inquiries.filter((item) => item.status === status).length }))
    const now = Date.now()
    return { daily, statuses, totals: { total: inquiries.length, last30Days: inquiries.filter((item) => now - new Date(item.createdAt).getTime() <= 30 * 86400000).length, last7Days: inquiries.filter((item) => now - new Date(item.createdAt).getTime() <= 7 * 86400000).length } }
  },
}
