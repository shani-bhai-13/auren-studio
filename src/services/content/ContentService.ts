import { apiClient, apiConfig } from '../api/ApiClient'
import { contentRepository } from '../../database/repositories/ContentRepository'
import type { ContentInput, ContentKind, ContentRecord } from '../../types/content'

type DataResponse<T> = { data: T }

export const contentService = {
  async getAll(kind: ContentKind): Promise<ContentRecord[]> {
    if (apiConfig.isConfigured) {
      const response = await apiClient.get<DataResponse<ContentRecord[]>>(`/api/admin/content/${kind}`)
      return response.data
    }
    return contentRepository.getAll(kind)
  },
  async getPublished(kind: ContentKind): Promise<ContentRecord[]> {
    if (apiConfig.isConfigured) {
      const response = await apiClient.get<DataResponse<ContentRecord[]>>(`/api/content/${kind}`)
      return response.data
    }
    return (await contentRepository.getAll(kind)).filter((record) => record.isPublished)
  },
  async save(input: ContentInput, id?: string): Promise<ContentRecord> {
    if (apiConfig.isConfigured) {
      const response = id
        ? await apiClient.put<DataResponse<ContentRecord>>(`/api/admin/content/${input.kind}/${id}`, input)
        : await apiClient.post<DataResponse<ContentRecord>>(`/api/admin/content/${input.kind}`, input)
      return response.data
    }
    return contentRepository.save(input, id)
  },
  async remove(kind: ContentKind, id: string): Promise<void> {
    if (apiConfig.isConfigured) {
      await apiClient.delete(`/api/admin/content/${kind}/${id}`)
      return
    }
    await contentRepository.remove(id)
  },
}
