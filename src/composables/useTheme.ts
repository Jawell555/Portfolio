import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { ResolvedTheme, ThemePreference } from '@/types/portfolio'

const STORAGE_KEY = 'portfolio-theme'
const LIGHT_THEME_COLOR = '#f5f5f7'
const DARK_THEME_COLOR = '#0b0c0e'

const preference = ref<ThemePreference>('system')
const systemDark = ref(false)
let initialized = false
let mediaQuery: MediaQueryList | null = null

const resolvedTheme = computed<ResolvedTheme>(() => {
  if (preference.value === 'system') {
    return systemDark.value ? 'dark' : 'light'
  }
  return preference.value
})

function syncDocumentTheme(theme: ResolvedTheme): void {
  const root = document.documentElement
  root.dataset.theme = theme
  root.style.colorScheme = theme

  const color = theme === 'dark' ? DARK_THEME_COLOR : LIGHT_THEME_COLOR
  let meta = document.querySelector('meta[name="theme-color"]:not([media])')
  if (!meta) {
    meta = document.createElement('meta')
    meta.setAttribute('name', 'theme-color')
    document.head.appendChild(meta)
  }
  meta.setAttribute('content', color)
}

function readStoredPreference(): ThemePreference {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === 'light' || raw === 'dark') {
      return raw
    }
  } catch {
    // Ignore storage access errors in private contexts
  }
  return 'system'
}

function handleMediaChange(event: MediaQueryListEvent): void {
  systemDark.value = event.matches
  if (preference.value === 'system') {
    syncDocumentTheme(resolvedTheme.value)
  }
}

export function useTheme() {
  const initTheme = (): void => {
    if (initialized || typeof window === 'undefined') return
    initialized = true
    mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    systemDark.value = mediaQuery.matches
    preference.value = readStoredPreference()
    syncDocumentTheme(resolvedTheme.value)
    mediaQuery.addEventListener('change', handleMediaChange)
  }

  const setPreference = (next: ThemePreference): void => {
    preference.value = next
    try {
      if (next === 'system') {
        localStorage.removeItem(STORAGE_KEY)
      } else {
        localStorage.setItem(STORAGE_KEY, next)
      }
    } catch {
      // Ignore storage access errors
    }
    syncDocumentTheme(resolvedTheme.value)
  }

  const toggleTheme = (): void => {
    setPreference(resolvedTheme.value === 'dark' ? 'light' : 'dark')
  }

  onMounted(initTheme)

  onBeforeUnmount(() => {
    // Keep singleton listener alive across components; no teardown per consumer
  })

  return {
    preference,
    resolvedTheme,
    isDark: computed(() => resolvedTheme.value === 'dark'),
    setPreference,
    toggleTheme,
  }
}
