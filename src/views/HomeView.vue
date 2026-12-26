<script setup lang="ts">
import { ArrowRight, MapPin } from '@lucide/vue'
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
        <!-- Subtle ambient route path inspired by Kolehiyohoo commute maps -->
        <svg
          class="ambient-route no-print"
          viewBox="0 0 360 440"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M28 72 C 110 18, 290 22, 338 112 S 332 340, 224 410"
            stroke="var(--color-route-stroke)"
            stroke-width="1.5"
            stroke-dasharray="5 7"
            stroke-linecap="round"
            class="route-dash"
          />
          <circle cx="28" cy="72" r="4" fill="var(--color-accent)" opacity="0.5" />
          <circle cx="224" cy="410" r="3.5" fill="var(--color-accent)" opacity="0.35" />
        </svg>

        <div class="portrait-frame">
          <img
            :src="profile.portrait"
            :alt="profile.portraitAlt"
            class="h-full w-full object-cover object-top"
            width="420"
            height="480"
          />
        </div>

        <!-- Subtle floating project-inspired ambient chips (non-blocking, desktop/tablet) -->
        <div class="ambient-chip ambient-chip--route no-print" aria-hidden="true">
          <MapPin :size="12" :stroke-width="2" class="text-[var(--color-accent)]" />
          <span>Kolehiyohoo</span>
        </div>

        <div class="ambient-chip ambient-chip--queue no-print" aria-hidden="true">
          <span class="pulse-dot"></span>
          <span class="chip-mono">#001</span>
          <span class="text-[var(--color-ink-tertiary)]">Canteena</span>
        </div>

        <div class="ambient-chip ambient-chip--api no-print" aria-hidden="true">
          <span class="chip-method">GET</span>
          <span class="chip-mono">/api/logs</span>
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
  position: relative;
  width: 100%;
  max-width: 23.5rem;
}

.portrait-frame {
  position: relative;
  z-index: 1;
  aspect-ratio: 4 / 5;
  width: 100%;
  overflow: hidden;
  border-radius: 1.75rem;
  background-color: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-card);
}

.ambient-route {
  position: absolute;
  inset: -1.6rem -1.8rem -1.4rem -1.6rem;
  width: calc(100% + 3.4rem);
  height: calc(100% + 3rem);
  z-index: 0;
  pointer-events: none;
}

.route-dash {
  animation: route-flow 18s linear infinite;
}

@keyframes route-flow {
  from {
    stroke-dashoffset: 0;
  }
  to {
    stroke-dashoffset: -120;
  }
}

.ambient-chip {
  position: absolute;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.36rem 0.72rem;
  border-radius: var(--radius-pill);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.006em;
  color: var(--color-ink);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-card);
  pointer-events: none;
  transition: transform 260ms var(--ease-out), border-color 220ms var(--ease-out);
}

.ambient-chip--route {
  top: 1.25rem;
  right: -1.15rem;
}

.ambient-chip--queue {
  bottom: 4.5rem;
  left: -1.35rem;
}

.ambient-chip--api {
  bottom: 1.1rem;
  right: -0.95rem;
}

.chip-mono {
  font-family: var(--font-mono);
  font-size: 0.71rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.chip-method {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  font-weight: 700;
  color: var(--color-accent);
}

.pulse-dot {
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background-color: var(--color-success);
  animation: quiet-pulse 3.2s ease-in-out infinite;
}

@keyframes quiet-pulse {
  0%,
  100% {
    opacity: 0.45;
  }
  50% {
    opacity: 1;
  }
}

@media (hover: hover) and (pointer: fine) {
  .portrait-wrap:hover .ambient-chip--route {
    transform: translate(3px, -3px);
    border-color: var(--color-border-strong);
  }

  .portrait-wrap:hover .ambient-chip--queue {
    transform: translate(-3px, -2px);
    border-color: var(--color-border-strong);
  }

  .portrait-wrap:hover .ambient-chip--api {
    transform: translate(3px, 2px);
    border-color: var(--color-border-strong);
  }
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

  .ambient-route,
  .ambient-chip {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .route-dash,
  .pulse-dot {
    animation: none;
  }

  .portrait-wrap:hover .ambient-chip {
    transform: none;
  }
}
</style>
