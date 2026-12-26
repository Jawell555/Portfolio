<script setup lang="ts">
import { ArrowRight } from '@lucide/vue'
import { profile } from '@/data/profile'
import ActionButton from '@/components/ui/ActionButton.vue'
</script>

<template>
  <section class="home-hero page-shell">
    <div class="grid items-center gap-10 md:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)] md:gap-12 lg:gap-16">
      <div class="flex flex-col items-start">
        <h1 class="hero-title hero-enter">
          {{ profile.headline }}
        </h1>

        <p class="hero-tagline hero-enter hero-enter-delay-1">
          {{ profile.tagline }}
        </p>

        <p class="hero-body hero-enter hero-enter-delay-2">
          {{ profile.heroIntro }}
        </p>

        <div class="mt-8 flex flex-wrap items-center gap-3 hero-enter hero-enter-delay-3">
          <ActionButton to="/projects" variant="primary">
            View Projects
            <ArrowRight :size="16" aria-hidden="true" />
          </ActionButton>
          <ActionButton to="/about" variant="secondary">
            About Me
          </ActionButton>
          <ActionButton to="/contact" variant="ghost">
            Get in Touch
          </ActionButton>
        </div>
      </div>

      <div class="portrait-wrap hero-enter hero-enter-delay-1 md:justify-self-end">
        <div class="portrait-frame">
          <img
            :src="profile.portrait"
            :alt="profile.portraitAlt"
            class="h-full w-full object-cover object-top"
            width="420"
            height="480"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.home-hero {
  min-height: calc(100svh - var(--header-height) - 5.5rem);
  display: flex;
  align-items: center;
  padding-block: clamp(2.5rem, 6vw, 4.75rem);
}

.hero-title {
  margin: 0;
  font-size: clamp(2.35rem, 5.2vw, 3.85rem);
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: -0.028em;
  color: var(--color-ink);
  max-width: 14ch;
}

.hero-tagline {
  margin: 1rem 0 0;
  font-size: clamp(1.125rem, 2vw, 1.375rem);
  font-weight: 500;
  line-height: 1.35;
  letter-spacing: -0.012em;
  color: var(--color-ink-secondary);
}

.hero-body {
  margin: 1.25rem 0 0;
  font-size: 1rem;
  line-height: 1.62;
  color: var(--color-ink-secondary);
  max-width: 56ch;
}

.portrait-wrap {
  width: 100%;
  max-width: 24rem;
}

.portrait-frame {
  aspect-ratio: 4 / 5;
  width: 100%;
  overflow: hidden;
  border-radius: 1.75rem;
  background-color: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-card);
}

@media (max-width: 767px) {
  .home-hero {
    min-height: auto;
  }

  .portrait-wrap {
    order: -1;
    max-width: 13.5rem;
  }

  .portrait-frame {
    aspect-ratio: 1 / 1;
    border-radius: 1.5rem;
  }
}
</style>
