import { profile } from '@/data/profile'

export function usePrintCv() {
  function printCv(): void {
    const originalTitle = document.title
    document.title = profile.cvFilename

    let restored = false
    const restoreTitle = (): void => {
      if (restored) return
      restored = true
      document.title = originalTitle
      window.removeEventListener('afterprint', restoreTitle)
    }

    window.addEventListener('afterprint', restoreTitle)
    window.print()

    // Fallback if afterprint does not fire in some environments
    window.setTimeout(restoreTitle, 1000)
  }

  return { printCv }
}
