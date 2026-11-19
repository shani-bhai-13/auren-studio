
export type InquiryStatus =
  | 'new'
  | 'reviewing'
  | 'accepted'
  | 'completed'
  | 'archived'

export type InquiryPriority = 'low' | 'normal' | 'high' | 'urgent'

export interface Inquiry {
  id: string
  name: string
  email: string
  company: string
  projectType: string
  budget: string
  message: string
  status: InquiryStatus
  priority?: InquiryPriority
  internalNotes?: string
  createdAt: string
  updatedAt: string
}

export type CreateInquiryInput = Omit<
  Inquiry,
  'id' | 'status' | 'createdAt' | 'updatedAt'
>

export interface InquiryStats {
  total: number
  new: number
  reviewing: number
  accepted: number
  completed: number
}
