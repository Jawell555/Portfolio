export type ThemePreference = 'system' | 'light' | 'dark'
export type ResolvedTheme = 'light' | 'dark'

export interface Profile {
  fullName: string
  shortName: string
  headline: string
  tagline: string
  heroIntro: string
  bio: string[]
  roleLabel: string
  education: {
    degree: string
    school: string
    campus?: string
  }
  currentFocus: string
  email: string
  portrait: string
  portraitAlt: string
  logo: string
  cvFilename: string
}

export interface ProjectLink {
  label: string
  url: string
  kind: 'github' | 'live'
}

export type ProjectPlaceholderTheme = 'kolehiyohoo' | 'canteena' | 'valsens' | null

export interface Project {
  id: string
  title: string
  category: string
  featured: boolean
  collaboration: 'Solo' | 'Group' | 'Capstone / Group'
  summary: string
  overview: string
  highlights: string[]
  technologies: string[]
  image: string | null
  imageAlt: string
  placeholderTheme: ProjectPlaceholderTheme
  links: ProjectLink[]
  availabilityNote?: string | null
}

export interface SkillCategory {
  id: string
  label: string
  items: string[]
}

export type SocialIconId = 'email' | 'linkedin' | 'instagram' | 'facebook' | 'github'

export interface SocialLink {
  id: SocialIconId
  label: string
  handle: string
  url: string
  external: boolean
}

export interface ContactFormValues {
  name: string
  email: string
  subject: string
  message: string
  botcheck: string
}

export type ContactFormErrors = Partial<Record<'name' | 'email' | 'subject' | 'message', string>>
export type ContactSubmissionStatus = 'idle' | 'submitting' | 'success' | 'error'
