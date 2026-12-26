import type { SkillCategory } from '@/types/portfolio'

export const skillCategories: SkillCategory[] = [
  {
    id: 'languages',
    label: 'Languages',
    items: ['Java', 'C#', 'JavaScript', 'TypeScript'],
  },
  {
    id: 'frontend',
    label: 'Frontend',
    items: ['HTML / CSS', 'Vue', 'Tailwind CSS'],
  },
  {
    id: 'backend-data',
    label: 'Backend & Data',
    items: ['Laravel', 'REST APIs', 'Supabase', 'MySQL / PostgreSQL'],
  },
  {
    id: 'tools',
    label: 'Tools',
    items: ['Git / GitHub'],
  },
  {
    id: 'ai',
    label: 'AI',
    items: ['Antigravity'],
  },
]
