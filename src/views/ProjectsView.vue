<script setup lang="ts">
import { computed, ref } from 'vue'
import ProjectCard from '@/components/projects/ProjectCard.vue'
import ProjectDetailModal from '@/components/projects/ProjectDetailModal.vue'
import { projects } from '@/data/projects'
import type { Project } from '@/types/portfolio'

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
  <section class="page-shell py-12 md:py-16">
    <div class="max-w-[58ch]">
      <h1 class="m-0 text-[clamp(2rem,3.6vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.024em] text-[var(--color-ink)]">
        Projects
      </h1>
      <p class="mt-3 mb-0 text-[1rem] leading-[1.6] text-[var(--color-ink-secondary)]">
        Selected web, desktop, and backend projects. Select any card to read more about what it does and how it was built.
      </p>
    </div>

    <!-- Featured top row: Kolehiyohoo & Canteena -->
    <div class="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
      <div
        v-for="(project, index) in featuredProjects"
        :key="project.id"
        class="card-enter h-full"
        :style="{ animationDelay: `${index === 0 ? 0 : 55}ms` }"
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

    <ProjectDetailModal
      :project="selectedProject"
      @close="closeProject"
    />
  </section>
</template>
