import { apiClient, apiConfig } from '../api/ApiClient'

export type ActivityItem = { id: string; action: string; entityType: string; entityId: string; summary: string; metadata: Record<string, unknown>; createdAt: string }
type DataResponse<T> = { data: T; pagination?: { page: number; limit: number; total: number } }

export const activityService = {
  async getAll(page = 1, limit = 30): Promise<{ items: ActivityItem[]; total: number }> {
    if (!apiConfig.isConfigured) return { items: [], total: 0 }
    const response = await apiClient.get<DataResponse<ActivityItem[]>>(`/api/admin/activity?page=${page}&limit=${limit}`)
    return { items: response.data, total: response.pagination?.total ?? response.data.length }
  },
}
