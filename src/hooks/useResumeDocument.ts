import { useEffect, useState } from 'react'
import { preferenceRepository } from '../database/repositories/PreferenceRepository'
import { apiClient, apiConfig } from '../services/api/ApiClient'

export type ResumeDocument = { name: string; size: number; uploadedAt: string; dataUrl?: string; fileUrl?: string }
type DataResponse<T> = { data: T }

export function useResumeDocument() {
  const [resume, setResume] = useState<ResumeDocument | null>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        if (apiConfig.isConfigured) {
          const response = await apiClient.get<DataResponse<Omit<ResumeDocument, 'dataUrl'> | null>>('/api/resume')
          if (active) setResume(response.data ? { ...response.data, fileUrl: `${apiConfig.baseUrl}/api/resume/file` } : null)
        } else {
          const value = await preferenceRepository.get<ResumeDocument | null>('resume-document', null)
          if (active) setResume(value)
        }
      } catch { if (active) setResume(null) }
      finally { if (active) setLoading(false) }
    }
    void load()
    return () => { active = false }
  }, [])
  return { resume, loading, setResume }
}
