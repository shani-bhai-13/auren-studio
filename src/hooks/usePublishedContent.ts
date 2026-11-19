import { useEffect, useState } from 'react'
import { contentService } from '../services/content/ContentService'
import type { ContentKind, ContentRecord } from '../types/content'

export function usePublishedContent(kind: ContentKind) {
  const [records, setRecords] = useState<ContentRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    setIsLoading(true)
    setError(null)
    contentService.getPublished(kind)
      .then((items) => {
        if (active) setRecords(items)
      })
      .catch(() => {
        if (active) setError('Published content could not be loaded from the configured data source.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => { active = false }
  }, [kind])

  return { records, isLoading, error }
}
