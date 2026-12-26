import { nextTick, onBeforeUnmount, watch, type Ref } from 'vue'

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

export function useDialogFocus(
  isOpen: Ref<boolean>,
  dialogRef: Ref<HTMLElement | null>,
  onClose: () => void,
) {
  let previousFocus: HTMLElement | null = null
  let previousOverflow = ''

  function getFocusableElements(): HTMLElement[] {
    if (!dialogRef.value) return []
    return Array.from(dialogRef.value.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
      (el) => el.offsetParent !== null || el === document.activeElement,
    )
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (!isOpen.value) return

    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
      return
    }

    if (event.key !== 'Tab') return

    const focusable = getFocusableElements()
    if (focusable.length === 0) {
      event.preventDefault()
      dialogRef.value?.focus()
      return
    }

    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    const active = document.activeElement as HTMLElement | null

    if (event.shiftKey) {
      if (!active || active === first || !dialogRef.value?.contains(active)) {
        event.preventDefault()
        last.focus()
      }
    } else if (!active || active === last || !dialogRef.value?.contains(active)) {
      event.preventDefault()
      first.focus()
    }
  }

  watch(isOpen, async (open) => {
    if (open) {
      previousFocus = document.activeElement as HTMLElement | null
      previousOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeydown)
      await nextTick()
      const focusable = getFocusableElements()
      if (focusable.length > 0) {
        focusable[0].focus()
      } else {
        dialogRef.value?.focus()
      }
    } else {
      window.removeEventListener('keydown', handleKeydown)
      document.body.style.overflow = previousOverflow
      await nextTick()
      previousFocus?.focus?.()
      previousFocus = null
    }
  })

  onBeforeUnmount(() => {
    window.removeEventListener('keydown', handleKeydown)
    if (isOpen.value) {
      document.body.style.overflow = previousOverflow
    }
  })
}
