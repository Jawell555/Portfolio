<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'

interface Props {
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md'
  to?: RouteLocationRaw
  href?: string
  external?: boolean
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  busy?: boolean
  fullWidth?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'secondary',
  size: 'md',
  to: undefined,
  href: undefined,
  external: false,
  type: 'button',
  disabled: false,
  busy: false,
  fullWidth: false,
})

const isExternal = computed(() => props.external || (props.href?.startsWith('http') ?? false))

const classes = computed(() => [
  'action-btn',
  `action-btn--${props.variant}`,
  `action-btn--${props.size}`,
  props.fullWidth ? 'w-full' : '',
])
</script>

<template>
  <RouterLink
    v-if="to"
    :to="to"
    :class="classes"
  >
    <slot />
  </RouterLink>
  <a
    v-else-if="href"
    :href="href"
    :target="isExternal ? '_blank' : undefined"
    :rel="isExternal ? 'noopener noreferrer' : undefined"
    :class="classes"
  >
    <slot />
  </a>
  <button
    v-else
    :type="type"
    :disabled="disabled || busy"
    :aria-busy="busy || undefined"
    :class="classes"
  >
    <slot />
  </button>
</template>

<style scoped>
.action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-weight: 500;
  letter-spacing: -0.005em;
  line-height: 1.2;
  border-radius: var(--radius-pill);
  border: 1px solid transparent;
  cursor: pointer;
  white-space: nowrap;
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
  text-decoration: none;
  transition: transform var(--duration-press) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out),
    opacity var(--duration-fast) var(--ease-out);
}

.action-btn--sm {
  min-height: 2.25rem;
  padding: 0.5rem 0.95rem;
  font-size: 0.875rem;
}

.action-btn--md {
  min-height: 2.75rem;
  padding: 0.65rem 1.25rem;
  font-size: 0.9375rem;
}

.action-btn--primary {
  background-color: var(--color-btn-primary-bg);
  color: var(--color-btn-primary-ink);
}

.action-btn--secondary {
  background-color: var(--color-surface);
  color: var(--color-ink);
  border-color: var(--color-border-strong);
}

.action-btn--ghost {
  background-color: transparent;
  color: var(--color-ink-secondary);
}

.action-btn:active:not(:disabled) {
  transform: scale(0.97);
}

.action-btn:disabled {
  opacity: 0.58;
  cursor: not-allowed;
}

@media (hover: hover) and (pointer: fine) {
  .action-btn--primary:hover:not(:disabled) {
    background-color: var(--color-btn-primary-bg-hover);
  }

  .action-btn--secondary:hover:not(:disabled) {
    background-color: var(--color-surface-subtle);
    border-color: var(--color-border-strong);
  }

  .action-btn--ghost:hover:not(:disabled) {
    color: var(--color-ink);
    background-color: var(--color-surface-subtle);
  }
}

@media (prefers-reduced-motion: reduce) {
  .action-btn:active:not(:disabled) {
    transform: none;
  }
}
</style>
