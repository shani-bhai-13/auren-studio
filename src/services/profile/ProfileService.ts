import { apiClient, apiConfig } from '../api/ApiClient'
import { preferenceRepository } from '../../database/repositories/PreferenceRepository'
import type { SiteProfile } from '../../hooks/useSiteProfile'

type DataResponse<T> = { data: T }

export const profileService = {
  async get(fallback: SiteProfile): Promise<SiteProfile> {
    if (apiConfig.isConfigured) {
      const response = await apiClient.get<DataResponse<SiteProfile | null>>('/api/settings/site-profile')
      return response.data ? { ...fallback, ...response.data } : fallback
    }
    const stored = await preferenceRepository.get<SiteProfile>('site-profile', fallback)
    return { ...fallback, ...stored }
  },
  async save(profile: SiteProfile): Promise<void> {
    if (apiConfig.isConfigured) {
      await apiClient.put('/api/admin/settings/site-profile', { profile })
      return
    }
    await preferenceRepository.set('site-profile', profile)
  },
}
