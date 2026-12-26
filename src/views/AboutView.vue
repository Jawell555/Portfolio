<script setup lang="ts">
import { ArrowRight, Compass, Download, GraduationCap } from '@lucide/vue'
import ActionButton from '@/components/ui/ActionButton.vue'
import { usePrintCv } from '@/composables/usePrintCv'
import { profile } from '@/data/profile'
import { projects } from '@/data/projects'
import { skillCategories } from '@/data/skills'

const { printCv } = usePrintCv()
</script>

<template>
  <section class="page-shell py-12 md:py-16">
    <div class="cv-sheet surface-card p-6 sm:p-8 md:p-10">
      <!-- Top identity row -->
      <div class="flex flex-col-reverse items-start justify-between gap-6 border-b border-[var(--color-border)] pb-8 sm:flex-row sm:items-center">
        <div class="max-w-[54ch]">
          <h1 class="m-0 text-[clamp(2rem,3.6vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.024em] text-[var(--color-ink)]">
            About Me
          </h1>
          <p class="mt-2.5 mb-0 text-[1.0625rem] font-medium text-[var(--color-ink)]">
            {{ profile.fullName }}
          </p>
          <p class="mt-1 mb-0 text-[0.9375rem] text-[var(--color-ink-secondary)]">
            {{ profile.roleLabel }}
          </p>
        </div>

        <div class="portrait-frame shrink-0">
          <img
            :src="profile.portrait"
            :alt="profile.portraitAlt"
            class="h-full w-full object-cover object-top"
            width="160"
            height="160"
          />
        </div>
      </div>

      <!-- Bio -->
      <div class="mt-8 space-y-4 max-w-[68ch]">
        <p
          v-for="(paragraph, index) in profile.bio"
          :key="index"
          class="m-0 text-[1rem] leading-[1.66]"
          :class="index === 0 ? 'text-[var(--color-ink)] font-medium' : 'text-[var(--color-ink-secondary)]'"
        >
          {{ paragraph }}
        </p>
      </div>

      <!-- Highlights: Education & Focus -->
      <div class="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div class="cv-block info-tile">
          <div class="flex items-center gap-2 text-[var(--color-ink)]">
            <GraduationCap :size="18" :stroke-width="1.9" aria-hidden="true" />
            <h2 class="m-0 text-[0.95rem] font-semibold tracking-[-0.01em]">Education</h2>
          </div>
          <p class="mt-2 mb-0 text-[0.9375rem] font-medium text-[var(--color-ink)]">
            {{ profile.education.degree }}
          </p>
          <p class="mt-0.5 mb-0 text-[0.875rem] text-[var(--color-ink-secondary)]">
            {{ profile.education.school }}
            <span v-if="profile.education.campus"> — {{ profile.education.campus }}</span>
          </p>
        </div>

        <div class="cv-block info-tile">
          <div class="flex items-center gap-2 text-[var(--color-ink)]">
            <Compass :size="18" :stroke-width="1.9" aria-hidden="true" />
            <h2 class="m-0 text-[0.95rem] font-semibold tracking-[-0.01em]">Current Focus</h2>
          </div>
          <p class="mt-2 mb-0 text-[0.9375rem] font-medium text-[var(--color-ink)]">
            {{ profile.currentFocus }}
          </p>
          <p class="mt-0.5 mb-0 text-[0.875rem] text-[var(--color-ink-secondary)]">
            {{ profile.email }}
          </p>
        </div>
      </div>

      <!-- Categorized Skills -->
      <div class="mt-10">
        <h2 class="m-0 text-[clamp(1.2rem,2vw,1.4rem)] font-semibold leading-[1.25] tracking-[-0.016em] text-[var(--color-ink)]">
          Core Skills & Technologies
        </h2>

        <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div
            v-for="(group, index) in skillCategories"
            :key="group.id"
            class="cv-block skill-group"
            :class="{
              'sm:col-span-2':
                skillCategories.length % 2 === 1 && index === skillCategories.length - 1,
            }"
          >
            <h3 class="m-0 text-[0.875rem] font-semibold text-[var(--color-ink)]">
              {{ group.label }}
            </h3>
            <div class="mt-3 flex flex-wrap gap-2">
              <span
                v-for="skill in group.items"
                :key="skill"
                class="skill-chip"
              >
                {{ skill }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Print-only Selected Projects summary for complete CV PDF -->
      <div class="print-only-section hidden print:block">
        <h2 class="cv-print-heading">Selected Projects</h2>
        <div class="cv-projects-list">
          <div
            v-for="project in projects"
            :key="project.id"
            class="cv-block cv-project-row"
          >
            <div class="cv-project-head">
              <strong class="text-[0.9rem] font-semibold text-[var(--color-ink)]">
                {{ project.title }}
              </strong>
              <span class="text-[0.76rem] text-[var(--color-ink-tertiary)]">
                {{ project.category }} · {{ project.collaboration }}
              </span>
            </div>
            <p class="mt-1 mb-0 text-[0.8rem] leading-[1.45] text-[var(--color-ink-secondary)]">
              {{ project.summary }}
            </p>
            <p class="mt-1 mb-0 text-[0.75rem] text-[var(--color-ink-tertiary)]">
              Stack: {{ project.technologies.join(', ') }}
              <template v-if="project.links.length > 0">
                · {{ project.links[0].url.replace(/^https?:\/\//, '') }}
              </template>
            </p>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="no-print mt-10 flex flex-wrap items-center gap-3 border-t border-[var(--color-border)] pt-6">
        <ActionButton to="/projects" variant="primary">
          View Projects
          <ArrowRight :size="16" aria-hidden="true" />
        </ActionButton>
        <ActionButton to="/contact" variant="secondary">
          Get in Touch
        </ActionButton>
        <ActionButton variant="secondary" @click="printCv">
          <Download :size="16" aria-hidden="true" />
          Download CV
        </ActionButton>
      </div>
    </div>
  </section>
</template>

<style scoped>
.portrait-frame {
  width: 7.5rem;
  height: 7.5rem;
  overflow: hidden;
  border-radius: 1.5rem;
  border: 1px solid var(--color-border);
  background-color: var(--color-surface-subtle);
}

@media (min-width: 640px) {
  .portrait-frame {
    width: 9rem;
    height: 9rem;
  }
}

.info-tile,
.skill-group {
  padding: 1.15rem 1.25rem;
  border-radius: var(--radius-md);
  background-color: var(--color-canvas);
  border: 1px solid var(--color-border);
}

.skill-chip {
  display: inline-flex;
  align-items: center;
  padding: 0.3rem 0.72rem;
  border-radius: var(--radius-pill);
  font-size: 0.84rem;
  font-weight: 500;
  letter-spacing: 0.006em;
  color: var(--color-ink);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  transition: transform var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

@media (hover: hover) and (pointer: fine) {
  .skill-chip:hover {
    transform: translateY(-1px);
    border-color: var(--color-border-strong);
    background-color: var(--color-surface-subtle);
  }
}

@media (prefers-reduced-motion: reduce) {
  .skill-chip:hover {
    transform: none;
  }
}
</style>
