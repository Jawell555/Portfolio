<script setup lang="ts">
import { profile } from '@/data/profile'

const year = new Date().getFullYear()
</script>

<template>
  <footer class="site-footer no-print">
    <div class="page-shell flex items-center justify-center py-7 sm:justify-start">
      <p class="m-0 text-[0.875rem] text-[var(--color-ink-tertiary)]">
        © {{ year }} {{ profile.fullName }}
      </p>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  border-top: 1px solid var(--color-border);
  padding-bottom: env(safe-area-inset-bottom, 0px);
}
</style>
