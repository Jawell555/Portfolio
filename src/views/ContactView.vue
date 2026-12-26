<script setup lang="ts">
import { nextTick } from 'vue'
import { AlertCircle, ArrowUpRight, CheckCircle2, Loader2, Send } from '@lucide/vue'
import ActionButton from '@/components/ui/ActionButton.vue'
import SocialIcon from '@/components/ui/SocialIcon.vue'
import { useContactForm } from '@/composables/useContactForm'
import { profile } from '@/data/profile'
import { socialLinks } from '@/data/socials'

const { values, errors, status, feedbackMessage, validateField, submit } = useContactForm()

async function onSubmit(): Promise<void> {
  const firstInvalid = await submit()
  if (firstInvalid) {
    await nextTick()
    const el = document.getElementById(`contact-${firstInvalid}`)
    el?.focus()
  }
}
</script>

<template>
  <section class="page-shell py-12 md:py-16">
    <div class="max-w-[56ch]">
      <h1 class="m-0 text-[clamp(2rem,3.6vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.024em] text-[var(--color-ink)]">
        Contact
      </h1>
      <p class="mt-3 mb-0 text-[1rem] leading-[1.6] text-[var(--color-ink-secondary)]">
        Have a project in mind, an opportunity, or a question? Reach out directly or send a message below.
      </p>
    </div>

    <div class="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-8">
      <!-- Direct links -->
      <div class="surface-card flex flex-col gap-6 p-6 sm:p-7">
        <div class="flex items-center gap-4">
          <div class="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)]">
            <img
              :src="profile.portrait"
              :alt="profile.portraitAlt"
              class="h-full w-full object-cover object-top"
              width="64"
              height="64"
            />
          </div>
          <div class="min-w-0">
            <h2 class="m-0 text-[1.125rem] font-semibold tracking-[-0.015em] text-[var(--color-ink)]">
              {{ profile.fullName }}
            </h2>
            <p class="m-0 mt-0.5 text-[0.875rem] text-[var(--color-ink-secondary)]">
              Direct channels
            </p>
          </div>
        </div>

        <div class="flex flex-col gap-2.5">
          <a
            v-for="social in socialLinks"
            :key="social.id"
            :href="social.url"
            :target="social.external ? '_blank' : undefined"
            :rel="social.external ? 'noopener noreferrer' : undefined"
            class="social-row"
          >
            <span class="social-icon-wrap">
              <SocialIcon :name="social.id" :size="18" />
            </span>
            <span class="min-w-0 flex-1">
              <span class="block text-[0.9375rem] font-medium text-[var(--color-ink)]">
                {{ social.label }}
              </span>
              <span class="block truncate text-[0.8125rem] text-[var(--color-ink-tertiary)]">
                {{ social.handle }}
              </span>
            </span>
            <ArrowUpRight
              v-if="social.external"
              :size="16"
              class="shrink-0 text-[var(--color-ink-tertiary)]"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>

      <!-- Inquiry Form -->
      <div class="surface-card p-6 sm:p-8">
        <h2 class="m-0 text-[1.25rem] font-semibold tracking-[-0.016em] text-[var(--color-ink)]">
          Send a Message
        </h2>

        <form class="mt-6 flex flex-col gap-5" novalidate @submit.prevent="onSubmit">
          <!-- Honeypot field -->
          <div class="sr-only" aria-hidden="true">
            <label for="contact-botcheck">Leave this field empty</label>
            <input
              id="contact-botcheck"
              v-model="values.botcheck"
              type="text"
              name="botcheck"
              tabindex="-1"
              autocomplete="off"
            />
          </div>

          <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label for="contact-name" class="field-label">Your Name</label>
              <input
                id="contact-name"
                v-model="values.name"
                type="text"
                name="name"
                autocomplete="name"
                enterkeyhint="next"
                placeholder="Jane Doe"
                class="field-input"
                :aria-invalid="Boolean(errors.name)"
                :aria-describedby="errors.name ? 'error-name' : undefined"
                @blur="validateField('name')"
              />
              <p v-if="errors.name" id="error-name" class="field-error">
                {{ errors.name }}
              </p>
            </div>

            <div>
              <label for="contact-email" class="field-label">Your Email</label>
              <input
                id="contact-email"
                v-model="values.email"
                type="email"
                name="email"
                inputmode="email"
                autocomplete="email"
                enterkeyhint="next"
                placeholder="you@example.com"
                class="field-input"
                :aria-invalid="Boolean(errors.email)"
                :aria-describedby="errors.email ? 'error-email' : undefined"
                @blur="validateField('email')"
              />
              <p v-if="errors.email" id="error-email" class="field-error">
                {{ errors.email }}
              </p>
            </div>
          </div>

          <div>
            <label for="contact-subject" class="field-label">Subject</label>
            <input
              id="contact-subject"
              v-model="values.subject"
              type="text"
              name="subject"
              enterkeyhint="next"
              placeholder="Project Inquiry"
              class="field-input"
              :aria-invalid="Boolean(errors.subject)"
              :aria-describedby="errors.subject ? 'error-subject' : undefined"
              @blur="validateField('subject')"
            />
            <p v-if="errors.subject" id="error-subject" class="field-error">
              {{ errors.subject }}
            </p>
          </div>

          <div>
            <label for="contact-message" class="field-label">Message</label>
            <textarea
              id="contact-message"
              v-model="values.message"
              name="message"
              rows="5"
              enterkeyhint="send"
              placeholder="Tell me a little about what you are working on..."
              class="field-input resize-y"
              :aria-invalid="Boolean(errors.message)"
              :aria-describedby="errors.message ? 'error-message' : undefined"
              @blur="validateField('message')"
            ></textarea>
            <p v-if="errors.message" id="error-message" class="field-error">
              {{ errors.message }}
            </p>
          </div>

          <!-- Inline status feedback -->
          <div
            v-if="status === 'success' && feedbackMessage"
            role="status"
            class="status-banner status-banner--success"
          >
            <CheckCircle2 :size="18" class="shrink-0" aria-hidden="true" />
            <span>{{ feedbackMessage }}</span>
          </div>

          <div
            v-else-if="status === 'error' && feedbackMessage"
            role="alert"
            class="status-banner status-banner--error"
          >
            <AlertCircle :size="18" class="shrink-0" aria-hidden="true" />
            <span>{{ feedbackMessage }}</span>
          </div>

          <div class="pt-1">
            <ActionButton
              type="submit"
              variant="primary"
              full-width
              :busy="status === 'submitting'"
            >
              <Loader2
                v-if="status === 'submitting'"
                :size="16"
                class="animate-spin"
                aria-hidden="true"
              />
              <Send v-else :size="16" aria-hidden="true" />
              <span>{{ status === 'submitting' ? 'Sending…' : 'Send Message' }}</span>
            </ActionButton>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>

<style scoped>
.social-row {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  min-height: 3.5rem;
  padding: 0.65rem 0.85rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  background-color: var(--color-canvas);
  text-decoration: none;
  transition: transform var(--duration-press) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out);
}

.social-row:active {
  transform: scale(0.985);
}

.social-icon-wrap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.35rem;
  height: 2.35rem;
  flex-shrink: 0;
  border-radius: 10px;
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  color: var(--color-ink);
}

.field-label {
  display: block;
  margin-bottom: 0.4rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-ink);
}

.field-input {
  width: 100%;
  min-height: 2.85rem;
  padding: 0.65rem 0.9rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-canvas);
  color: var(--color-ink);
  font-size: 1rem;
  line-height: 1.5;
  transition: border-color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

.field-input::placeholder {
  color: var(--color-ink-tertiary);
}

.field-input[aria-invalid="true"] {
  border-color: var(--color-danger);
}

.field-input:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 0;
  border-color: var(--color-focus-ring);
  background-color: var(--color-surface);
}

.field-error {
  margin: 0.35rem 0 0;
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--color-danger);
}

.status-banner {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  padding: 0.8rem 0.95rem;
  border-radius: var(--radius-sm);
  font-size: 0.9rem;
  line-height: 1.45;
  font-weight: 500;
}

.status-banner--success {
  background-color: var(--color-success-soft);
  color: var(--color-success);
  border: 1px solid color-mix(in srgb, var(--color-success) 25%, transparent);
}

.status-banner--error {
  background-color: var(--color-danger-soft);
  color: var(--color-danger);
  border: 1px solid color-mix(in srgb, var(--color-danger) 25%, transparent);
}

@media (hover: hover) and (pointer: fine) {
  .social-row:hover {
    background-color: var(--color-surface-subtle);
    border-color: var(--color-border-strong);
  }
}

@media (prefers-reduced-motion: reduce) {
  .social-row:active {
    transform: none;
  }
}
</style>
