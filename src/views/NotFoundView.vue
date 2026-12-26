<script setup lang="ts">
import ActionButton from '@/components/ui/ActionButton.vue'
</script>

<template>
  <section class="page-shell flex min-h-[60svh] flex-col items-start justify-center py-20">
    <h1 class="m-0 text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.1] tracking-[-0.025em] text-[var(--color-ink)]">
      Page not found
    </h1>
    <p class="mt-3 max-w-[46ch] text-[1rem] leading-[1.6] text-[var(--color-ink-secondary)]">
      The page you tried to open does not exist or may have moved. You can head back home or browse projects directly.
    </p>
    <div class="mt-7 flex flex-wrap gap-3">
      <ActionButton to="/" variant="primary">Back to Home</ActionButton>
      <ActionButton to="/projects" variant="secondary">View Projects</ActionButton>
    </div>
  </section>
</template>
