import { reactive, ref } from 'vue'
import { profile } from '@/data/profile'
import type {
  ContactFormErrors,
  ContactFormValues,
  ContactSubmissionStatus,
} from '@/types/portfolio'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const REQUEST_TIMEOUT_MS = 15_000

export function useContactForm() {
  const values = reactive<ContactFormValues>({
    name: '',
    email: '',
    subject: '',
    message: '',
    botcheck: '',
  })

  const errors = reactive<ContactFormErrors>({})
  const status = ref<ContactSubmissionStatus>('idle')
  const feedbackMessage = ref('')

  function validateField(field: keyof ContactFormErrors): boolean {
    const raw = values[field].trim()

    if (field === 'name') {
      if (!raw) {
        errors.name = 'Please enter your name.'
        return false
      }
      if (raw.length < 2) {
        errors.name = 'Name should be at least 2 characters.'
        return false
      }
      if (raw.length > 100) {
        errors.name = 'Name must be 100 characters or fewer.'
        return false
      }
      delete errors.name
      return true
    }

    if (field === 'email') {
      if (!raw) {
        errors.email = 'Please enter your email address.'
        return false
      }
      if (!EMAIL_PATTERN.test(raw) || raw.length > 150) {
        errors.email = 'Please enter a valid email address.'
        return false
      }
      delete errors.email
      return true
    }

    if (field === 'subject') {
      if (!raw) {
        errors.subject = 'Please add a short subject.'
        return false
      }
      if (raw.length < 2) {
        errors.subject = 'Subject should be at least 2 characters.'
        return false
      }
      if (raw.length > 150) {
        errors.subject = 'Subject must be 150 characters or fewer.'
        return false
      }
      delete errors.subject
      return true
    }

    if (!raw) {
      errors.message = 'Please write your message.'
      return false
    }
    if (raw.length < 10) {
      errors.message = 'Please write at least 10 characters.'
      return false
    }
    if (raw.length > 3000) {
      errors.message = 'Message must be 3,000 characters or fewer.'
      return false
    }
    delete errors.message
    return true
  }

  function validateAll(): keyof ContactFormErrors | null {
    const fields: Array<keyof ContactFormErrors> = ['name', 'email', 'subject', 'message']
    let firstInvalid: keyof ContactFormErrors | null = null
    for (const field of fields) {
      const ok = validateField(field)
      if (!ok && !firstInvalid) {
        firstInvalid = field
      }
    }
    return firstInvalid
  }

  function resetValues(): void {
    values.name = ''
    values.email = ''
    values.subject = ''
    values.message = ''
    values.botcheck = ''
    delete errors.name
    delete errors.email
    delete errors.subject
    delete errors.message
  }

  async function submit(): Promise<keyof ContactFormErrors | null> {
    if (status.value === 'submitting') return null

    feedbackMessage.value = ''
    const firstInvalid = validateAll()
    if (firstInvalid) {
      status.value = 'idle'
      return firstInvalid
    }

    // Silent honeypot short-circuit
    if (values.botcheck.trim() !== '') {
      status.value = 'success'
      feedbackMessage.value = 'Message sent. Thank you for reaching out.'
      resetValues()
      return null
    }

    const accessKey = import.meta.env.VITE_WEB3FORMS_KEY?.trim()
    if (!accessKey) {
      status.value = 'error'
      feedbackMessage.value = `The contact form is not configured yet. You can email me directly at ${profile.email}.`
      return null
    }

    status.value = 'submitting'
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

    try {
      const formData = new FormData()
      formData.append('access_key', accessKey)
      formData.append('name', values.name.trim())
      formData.append('email', values.email.trim())
      formData.append('subject', values.subject.trim())
      formData.append('message', values.message.trim())

      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      })

      let data: { success?: boolean; message?: string } | null = null
      try {
        data = await response.json()
      } catch {
        data = null
      }

      if (response.ok && data?.success !== false) {
        status.value = 'success'
        feedbackMessage.value = 'Your message has been sent. I will get back to you soon.'
        resetValues()
      } else {
        status.value = 'error'
        feedbackMessage.value =
          data?.message ||
          `Could not send your message right now. Please try again or email ${profile.email}.`
      }
    } catch {
      status.value = 'error'
      feedbackMessage.value = `Connection timed out or failed. Your message is still here — please retry or email ${profile.email}.`
    } finally {
      window.clearTimeout(timer)
    }

    return null
  }

  return {
    values,
    errors,
    status,
    feedbackMessage,
    validateField,
    submit,
  }
}
