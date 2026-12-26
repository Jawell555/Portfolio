<script setup lang="ts">
import { ArrowUpRight } from '@lucide/vue'
import ProjectPreview from '@/components/projects/ProjectPreview.vue'
import type { Project } from '@/types/portfolio'

const props = defineProps<{
  project: Project
  featured?: boolean
}>()

const emit = defineEmits<{
  select: [project: Project]
}>()

function onClick(): void {
  emit('select', props.project)
}
</script>

<template>
  <button
    type="button"
    class="project-card surface-card surface-card-interactive"
    :class="{ 'project-card--featured': featured }"
    :aria-label="`Inspect ${project.title} details`"
    @click="onClick"
  >
    <ProjectPreview
      :image="project.image"
      :image-alt="project.imageAlt"
      :placeholder-theme="project.placeholderTheme"
      :title="project.title"
    />

    <div class="project-card-body">
      <div class="flex items-center justify-between gap-2">
        <span class="inline-flex items-center gap-1.5 text-[0.8125rem] font-medium tracking-[0.005em] text-[var(--color-ink-tertiary)]">
          <span v-if="featured" class="featured-dot" aria-hidden="true"></span>
          {{ project.category }}
        </span>
        <span class="card-arrow" aria-hidden="true">
          <ArrowUpRight :size="16" :stroke-width="1.9" />
        </span>
      </div>

      <h3
        class="m-0 font-semibold leading-[1.28] tracking-[-0.015em] text-[var(--color-ink)]"
        :class="featured ? 'text-[1.25rem]' : 'text-[1.09rem]'"
      >
        {{ project.title }}
      </h3>

      <p class="m-0 text-[0.9375rem] leading-[1.55] text-[var(--color-ink-secondary)]">
        {{ project.summary }}
      </p>

      <div class="mt-auto flex flex-wrap gap-1.5 pt-2">
        <span
          v-for="tech in project.technologies"
          :key="tech"
          class="tech-chip"
        >
          {{ tech }}
        </span>
      </div>
    </div>
  </button>
</template>

<style scoped>
.project-card {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  text-align: left;
  padding: 0.9rem;
  gap: 1rem;
  cursor: pointer;
}

.project-card--featured {
  padding: 1.05rem;
}

.project-card:active {
  transform: scale(0.985);
  transition-duration: var(--duration-press);
}

.project-card-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.55rem;
  padding: 0 0.25rem 0.25rem;
}

.card-arrow {
  display: inline-flex;
  color: var(--color-ink-tertiary);
  transition: transform var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out);
}

.featured-dot {
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background-color: var(--color-accent);
  opacity: 0.85;
}

.tech-chip {
  display: inline-flex;
  align-items: center;
  padding: 0.24rem 0.62rem;
  border-radius: var(--radius-pill);
  font-size: 0.78rem;
  font-weight: 500;
  letter-spacing: 0.008em;
  color: var(--color-ink-secondary);
  background-color: var(--color-surface-subtle);
}

@media (hover: hover) and (pointer: fine) {
  .project-card:hover .card-arrow {
    color: var(--color-ink);
    transform: translate(2px, -2px);
  }

  .project-card:hover :deep(.preview-img),
  .project-card:hover :deep(.motif) {
    transform: scale(1.025);
  }
}

@media (prefers-reduced-motion: reduce) {
  .project-card:active,
  .card-arrow {
    transform: none !important;
  }
}
</style>
