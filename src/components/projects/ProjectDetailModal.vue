<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { ArrowUpRight, CheckCircle2, X } from '@lucide/vue'
import ProjectPreview from '@/components/projects/ProjectPreview.vue'
import ActionButton from '@/components/ui/ActionButton.vue'
import SocialIcon from '@/components/ui/SocialIcon.vue'
import { useDialogFocus } from '@/composables/useDialogFocus'
import type { Project } from '@/types/portfolio'

const props = defineProps<{
  project: Project | null
}>()

const emit = defineEmits<{
  close: []
}>()

const dialogRef = ref<HTMLElement | null>(null)
const titleId = useId()
const descId = useId()
const isOpen = computed(() => props.project !== null)

useDialogFocus(isOpen, dialogRef, () => emit('close'))
</script>

<template>
  <Teleport to="body">
    <Transition name="modal-backdrop">
      <div
        v-if="project"
        class="modal-scrim no-print"
        @click.self="emit('close')"
      >
        <Transition name="modal-sheet" appear>
          <div
            ref="dialogRef"
            class="modal-dialog"
            role="dialog"
            aria-modal="true"
            :aria-labelledby="titleId"
            :aria-describedby="descId"
            tabindex="-1"
          >
            <div class="modal-topbar">
              <div class="flex flex-wrap items-center gap-2">
                <span class="meta-pill">{{ project.category }}</span>
                <span class="meta-pill meta-pill--subtle">{{ project.collaboration }}</span>
              </div>

              <button
                type="button"
                class="modal-close"
                aria-label="Close project details"
                @click="emit('close')"
              >
                <X :size="18" :stroke-width="1.9" aria-hidden="true" />
              </button>
            </div>

            <div class="modal-scroll">
              <ProjectPreview
                :image="project.image"
                :image-alt="project.imageAlt"
                :placeholder-theme="project.placeholderTheme"
                :title="project.title"
                in-modal
              />

              <div class="mt-6 flex flex-col gap-5">
                <div>
                  <h2
                    :id="titleId"
                    class="m-0 text-[clamp(1.45rem,2.8vw,1.9rem)] font-bold leading-[1.18] tracking-[-0.022em] text-[var(--color-ink)]"
                  >
                    {{ project.title }}
                  </h2>
                  <p
                    :id="descId"
                    class="mt-3 mb-0 max-w-[65ch] text-[0.975rem] leading-[1.62] text-[var(--color-ink-secondary)]"
                  >
                    {{ project.overview }}
                  </p>
                </div>

                <div>
                  <h3 class="m-0 text-[0.9375rem] font-semibold tracking-[-0.01em] text-[var(--color-ink)]">
                    Key Highlights
                  </h3>
                  <ul class="mt-3 flex flex-col gap-2.5 p-0 list-none">
                    <li
                      v-for="item in project.highlights"
                      :key="item"
                      class="flex items-start gap-2.5 text-[0.9375rem] leading-[1.52] text-[var(--color-ink-secondary)]"
                    >
                      <CheckCircle2
                        :size="16"
                        :stroke-width="1.9"
                        class="mt-1 shrink-0 text-[var(--color-accent)]"
                        aria-hidden="true"
                      />
                      <span>{{ item }}</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 class="m-0 text-[0.9375rem] font-semibold tracking-[-0.01em] text-[var(--color-ink)]">
                    Technologies
                  </h3>
                  <div class="mt-2.5 flex flex-wrap gap-2">
                    <span
                      v-for="tech in project.technologies"
                      :key="tech"
                      class="tech-pill"
                    >
                      {{ tech }}
                    </span>
                  </div>
                </div>

                <div
                  v-if="project.links.length > 0 || project.availabilityNote"
                  class="flex flex-col gap-3 border-t border-[var(--color-border)] pt-5"
                >
                  <div v-if="project.links.length > 0" class="flex flex-wrap gap-2.5">
                    <ActionButton
                      v-for="link in project.links"
                      :key="link.url"
                      :href="link.url"
                      external
                      :variant="link.kind === 'live' ? 'primary' : 'secondary'"
                      size="sm"
                    >
                      <SocialIcon v-if="link.kind === 'github'" name="github" :size="15" />
                      <span>{{ link.label }}</span>
                      <ArrowUpRight :size="15" aria-hidden="true" />
                    </ActionButton>
                  </div>

                  <p
                    v-if="project.availabilityNote"
                    class="m-0 text-[0.875rem] text-[var(--color-ink-tertiary)]"
                  >
                    {{ project.availabilityNote }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-scrim {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: max(1rem, env(safe-area-inset-top, 0px))
    max(1rem, env(safe-area-inset-right, 0px))
    max(1rem, env(safe-area-inset-bottom, 0px))
    max(1rem, env(safe-area-inset-left, 0px));
  background-color: var(--color-scrim);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}

.modal-dialog {
  display: flex;
  flex-direction: column;
  width: min(44rem, 100%);
  max-height: calc(100dvh - 2rem);
  overflow: hidden;
  border-radius: var(--radius-lg);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border-strong);
  box-shadow: var(--shadow-modal);
  transform-origin: center;
  outline: none;
}

.modal-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--color-border);
}

.modal-scroll {
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 1.25rem;
}

.modal-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  flex-shrink: 0;
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border);
  background-color: var(--color-surface-subtle);
  color: var(--color-ink);
  cursor: pointer;
  transition: transform var(--duration-press) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out);
}

.modal-close:active {
  transform: scale(0.93);
}

.meta-pill {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.65rem;
  border-radius: var(--radius-pill);
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--color-ink);
  background-color: var(--color-surface-subtle);
}

.meta-pill--subtle {
  color: var(--color-ink-secondary);
}

.tech-pill {
  display: inline-flex;
  align-items: center;
  padding: 0.28rem 0.72rem;
  border-radius: var(--radius-pill);
  font-size: 0.8125rem;
  font-weight: 500;
  letter-spacing: 0.008em;
  color: var(--color-ink);
  background-color: var(--color-surface-subtle);
}

.modal-backdrop-enter-active {
  transition: opacity var(--duration-modal-enter) var(--ease-out);
}
.modal-backdrop-leave-active {
  transition: opacity var(--duration-modal-exit) var(--ease-out);
}
.modal-backdrop-enter-from,
.modal-backdrop-leave-to {
  opacity: 0;
}

.modal-sheet-enter-active {
  transition: transform var(--duration-modal-enter) var(--ease-out),
    opacity var(--duration-modal-enter) var(--ease-out);
}
.modal-sheet-leave-active {
  transition: transform var(--duration-modal-exit) var(--ease-out),
    opacity var(--duration-modal-exit) var(--ease-out);
}
.modal-sheet-enter-from,
.modal-sheet-leave-to {
  opacity: 0;
  transform: scale(0.96) translateY(8px);
}

@media (hover: hover) and (pointer: fine) {
  .modal-close:hover {
    border-color: var(--color-border-strong);
  }
}

@media (prefers-reduced-motion: reduce) {
  .modal-sheet-enter-from,
  .modal-sheet-leave-to {
    transform: none;
  }

  .modal-close:active {
    transform: none;
  }
}

@media (prefers-reduced-transparency: reduce) {
  .modal-scrim {
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
}
</style>
