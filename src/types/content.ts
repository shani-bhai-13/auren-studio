export type ContentKind = 'portfolio' | 'service'

export interface ContentRecord {
  id: string
  kind: ContentKind
  title: string
  slug: string
  summary: string
  category: string
  technologies: string[]
  url: string
  imageUrl?: string
  isPublished: boolean
  isFeatured: boolean
  createdAt: string
  updatedAt: string
}

export type ContentInput = Omit<ContentRecord, 'id' | 'createdAt' | 'updatedAt'>
