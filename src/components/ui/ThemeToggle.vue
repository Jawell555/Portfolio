<script setup lang="ts">
import { useTheme } from '@/composables/useTheme'
import { Moon, Sun } from '@lucide/vue'

const { isDark, toggleTheme } = useTheme()
</script>

<template>
  <button
    type="button"
    class="theme-toggle no-print"
    :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
    :title="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
    @click="toggleTheme"
  >
    <Transition name="theme-icon" mode="out-in">
      <Sun
        v-if="isDark"
        key="sun"
        :size="18"
        :stroke-width="1.8"
        aria-hidden="true"
      />
      <Moon
        v-else
        key="moon"
        :size="18"
        :stroke-width="1.8"
        aria-hidden="true"
      />
    </Transition>
  </button>
</template>

<style scoped>
.theme-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border);
  background-color: var(--color-surface);
  color: var(--color-ink);
  cursor: pointer;
  transition: transform var(--duration-press) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out);
}

.theme-toggle:active {
  transform: scale(0.94);
}

@media (hover: hover) and (pointer: fine) {
  .theme-toggle:hover {
    background-color: var(--color-surface-subtle);
    border-color: var(--color-border-strong);
  }
}

.theme-icon-enter-active,
.theme-icon-leave-active {
  transition: opacity 160ms var(--ease-out),
    transform 160ms var(--ease-out),
    filter 160ms var(--ease-out);
}

.theme-icon-enter-from {
  opacity: 0;
  transform: rotate(-20deg) scale(0.85);
  filter: blur(2px);
}

.theme-icon-leave-to {
  opacity: 0;
  transform: rotate(20deg) scale(0.85);
  filter: blur(2px);
}

@media (prefers-reduced-motion: reduce) {
  .theme-toggle:active,
  .theme-icon-enter-from,
  .theme-icon-leave-to {
    transform: none;
    filter: none;
  }
}
</style>
