import { useEffect, useState } from 'react'
import { profileService } from '../services/profile/ProfileService'

export type SiteProfile = {
  brandName: string
  tagline: string
  contactEmail: string
  phone: string
  location: string
  instagram: string
  linkedin: string
  behance: string
  professionalRole: string
  introduction: string
  professionalSummary: string
  skills: string[]
  education: string[]
  experience: string[]
  achievements: string[]
}

export const defaultSiteProfile: SiteProfile = {
  brandName: 'AUREN Studio',
  tagline: 'Digital Experiences, Engineered.',
  contactEmail: 'hello@auren.studio',
  phone: '',
  location: '',
  instagram: '',
  linkedin: '',
  behance: '',
  professionalRole: 'Digital Product & Creative Engineering Studio',
  introduction: '',
  professionalSummary: '',
  skills: [],
  education: [],
  experience: [],
  achievements: [],
}

export function useSiteProfile() {
  const [profile, setProfile] = useState<SiteProfile>(defaultSiteProfile)
  useEffect(() => {
    let active = true
    profileService.get(defaultSiteProfile)
      .then((value) => { if (active) setProfile({ ...defaultSiteProfile, ...value }) })
      .catch(() => undefined)
    return () => { active = false }
  }, [])
  return profile
}
