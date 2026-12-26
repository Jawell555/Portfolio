<script setup lang="ts">
import { computed, ref } from 'vue'
import { Box, LayoutGrid } from '@lucide/vue'
import ProjectCard from '@/components/projects/ProjectCard.vue'
import ProjectCubeShowcase from '@/components/projects/ProjectCubeShowcase.vue'
import ProjectDetailModal from '@/components/projects/ProjectDetailModal.vue'
import { useProjectsViewMode } from '@/composables/useProjectsViewMode'
import { projects } from '@/data/projects'
import type { Project } from '@/types/portfolio'

const { projectsViewMode, setProjectsViewMode } = useProjectsViewMode()

const featuredProjects = computed(() => projects.filter((p) => p.featured))
const otherProjects = computed(() => projects.filter((p) => !p.featured))

const selectedProject = ref<Project | null>(null)

function openProject(project: Project): void {
  selectedProject.value = project
}

function closeProject(): void {
  selectedProject.value = null
}
</script>

<template>
  <section
    class="page-shell"
    :class="projectsViewMode === 'cube' ? 'py-6 md:py-8' : 'py-12 md:py-16'"
  >
    <div class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div class="max-w-[54ch]">
        <h1 class="m-0 text-[clamp(2rem,3.6vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.024em] text-[var(--color-ink)]">
          Projects
        </h1>
        <p class="mt-3 mb-0 text-[1rem] leading-[1.6] text-[var(--color-ink-secondary)]">
          Selected web, desktop, and backend projects. Explore interactively on the 3D cube or browse the full grid.
        </p>
      </div>

      <!-- Segmented view mode toggle -->
      <div class="mode-toggle" role="group" aria-label="Projects layout view">
        <button
          type="button"
          class="mode-btn"
          :class="{ 'mode-btn--active': projectsViewMode === 'cube' }"
          :aria-pressed="projectsViewMode === 'cube'"
          @click="setProjectsViewMode('cube')"
        >
          <Box :size="15" :stroke-width="1.9" aria-hidden="true" />
          <span>3D Cube</span>
        </button>
        <button
          type="button"
          class="mode-btn"
          :class="{ 'mode-btn--active': projectsViewMode === 'grid' }"
          :aria-pressed="projectsViewMode === 'grid'"
          @click="setProjectsViewMode('grid')"
        >
          <LayoutGrid :size="15" :stroke-width="1.9" aria-hidden="true" />
          <span>Grid</span>
        </button>
      </div>
    </div>

    <Transition name="view-swap" mode="out-in">
      <!-- New Interactive 3D Rubik's Cube Showcase -->
      <ProjectCubeShowcase
        v-if="projectsViewMode === 'cube'"
        key="cube"
        :projects="projects"
        @select="openProject"
      />

      <!-- Classic Grid View -->
      <div v-else key="grid">
        <!-- Featured top row: Kolehiyohoo, Canteena & ValSens -->
        <div class="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="(project, index) in featuredProjects"
            :key="project.id"
            class="card-enter h-full"
            :style="{ animationDelay: `${[0, 55, 95][index] ?? 100}ms` }"
          >
            <ProjectCard
              :project="project"
              featured
              @select="openProject"
            />
          </div>
        </div>

        <!-- Earlier projects in balanced grid -->
        <div class="mt-12">
          <h2 class="m-0 text-[clamp(1.2rem,2vw,1.45rem)] font-semibold leading-[1.25] tracking-[-0.016em] text-[var(--color-ink)]">
            Earlier Work
          </h2>
          <div class="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div
              v-for="(project, index) in otherProjects"
              :key="project.id"
              class="card-enter h-full"
              :style="{ animationDelay: `${[105, 138, 165, 188][index] ?? 190}ms` }"
            >
              <ProjectCard
                :project="project"
                @select="openProject"
              />
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <ProjectDetailModal
      :project="selectedProject"
      @close="closeProject"
    />
  </section>
</template>

<style scoped>
.mode-toggle {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: 0.25rem;
  padding: 0.25rem;
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border);
  background-color: var(--color-surface);
  box-shadow: var(--shadow-card);
}

.mode-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.2rem;
  padding: 0.38rem 0.85rem;
  border-radius: var(--radius-pill);
  border: none;
  background-color: transparent;
  color: var(--color-ink-secondary);
  font-size: 0.84rem;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out),
    transform var(--duration-press) var(--ease-out);
}

.mode-btn:active {
  transform: scale(0.96);
}

.mode-btn--active {
  background-color: var(--color-btn-primary-bg);
  color: var(--color-btn-primary-ink);
}

@media (hover: hover) and (pointer: fine) {
  .mode-btn:hover:not(.mode-btn--active) {
    color: var(--color-ink);
    background-color: var(--color-surface-subtle);
  }
}

.view-swap-enter-active {
  transition: opacity 240ms var(--ease-out), transform 240ms var(--ease-out);
}
.view-swap-leave-active {
  transition: opacity 160ms var(--ease-out), transform 160ms var(--ease-out);
}
.view-swap-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.view-swap-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (prefers-reduced-motion: reduce) {
  .mode-btn:active,
  .view-swap-enter-from,
  .view-swap-leave-to {
    transform: none;
  }
}
</style>
