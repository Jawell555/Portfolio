<script setup lang="ts">
import { Clock, Compass, Crosshair, GraduationCap, MapPin, Search, UtensilsCrossed } from '@lucide/vue'
import type { ProjectPlaceholderTheme } from '@/types/portfolio'

defineProps<{
  image: string | null
  imageAlt: string
  placeholderTheme: ProjectPlaceholderTheme
  title: string
  inModal?: boolean
}>()
</script>

<template>
  <div class="preview-frame" :class="{ 'preview-frame--modal': inModal }">
    <img
      v-if="image"
      :src="image"
      :alt="imageAlt"
      class="preview-img"
      loading="lazy"
      decoding="async"
    />

    <!-- Bespoke editorial diagram motif for Kolehiyohoo -->
    <div
      v-else-if="placeholderTheme === 'kolehiyohoo'"
      class="motif motif--kolehiyohoo"
      role="img"
      :aria-label="imageAlt"
    >
      <div class="motif-window">
        <div class="motif-search">
          <Search :size="13" :stroke-width="2" aria-hidden="true" />
          <span class="motif-bar motif-bar--wide"></span>
        </div>

        <div class="motif-grid-k">
          <div class="motif-tile">
            <span class="motif-icon-pill">
              <GraduationCap :size="14" :stroke-width="1.9" aria-hidden="true" />
            </span>
            <span class="motif-bar motif-bar--mid"></span>
            <span class="motif-bar motif-bar--short"></span>
          </div>
          <div class="motif-tile">
            <span class="motif-icon-pill">
              <MapPin :size="14" :stroke-width="1.9" aria-hidden="true" />
            </span>
            <span class="motif-bar motif-bar--mid"></span>
            <span class="motif-bar motif-bar--short"></span>
          </div>
          <div class="motif-tile motif-tile--wide">
            <Compass :size="14" :stroke-width="1.9" aria-hidden="true" />
            <span class="motif-bar motif-bar--flex"></span>
            <span class="motif-dot-row">
              <span></span>
              <span></span>
              <span></span>
            </span>
          </div>
        </div>
      </div>
      <span class="motif-wordmark">{{ title }}</span>
    </div>

    <!-- Bespoke editorial diagram motif for Canteena -->
    <div
      v-else-if="placeholderTheme === 'canteena'"
      class="motif motif--canteena"
      role="img"
      :aria-label="imageAlt"
    >
      <div class="motif-window">
        <div class="motif-queue-top">
          <div class="motif-queue-badge">
            <span class="motif-queue-num">#001–#999</span>
          </div>
          <span class="motif-icon-pill motif-icon-pill--c">
            <UtensilsCrossed :size="14" :stroke-width="1.9" aria-hidden="true" />
          </span>
        </div>

        <div class="motif-lanes">
          <div class="motif-lane">
            <span class="motif-lane-label">Pending</span>
            <span class="motif-bar motif-bar--full"></span>
          </div>
          <div class="motif-lane">
            <span class="motif-lane-label">Preparing</span>
            <span class="motif-bar motif-bar--mid"></span>
          </div>
          <div class="motif-lane motif-lane--ready">
            <span class="motif-lane-label">
              <Clock :size="11" :stroke-width="2" aria-hidden="true" />
              Ready
            </span>
            <span class="motif-bar motif-bar--short"></span>
          </div>
        </div>
      </div>
      <span class="motif-wordmark">{{ title }}</span>
    </div>

    <!-- Bespoke editorial diagram motif for ValSens -->
    <div
      v-else-if="placeholderTheme === 'valsens'"
      class="motif motif--valsens"
      role="img"
      :aria-label="imageAlt"
    >
      <div class="motif-window">
        <div class="motif-queue-top">
          <div class="motif-valsens-badge">
            <span class="motif-queue-num">103° HFOV · PSA</span>
          </div>
          <span class="motif-icon-pill motif-icon-pill--v">
            <Crosshair :size="14" :stroke-width="1.9" aria-hidden="true" />
          </span>
        </div>

        <div class="motif-valsens-arena">
          <span class="motif-reticle-ring"></span>
          <span class="motif-reticle-dot"></span>
          <div class="motif-valsens-metrics">
            <span>eDPI</span>
            <span>cm/360</span>
            <span>HRTF 3D</span>
          </div>
        </div>
      </div>
      <span class="motif-wordmark">{{ title }}</span>
    </div>
  </div>
</template>

<style scoped>
.preview-frame {
  position: relative;
  aspect-ratio: 16 / 10;
  width: 100%;
  overflow: hidden;
  border-radius: var(--radius-md);
  background-color: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
}

.preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
  display: block;
  transition: transform 280ms var(--ease-out);
}

.motif {
  width: 100%;
  height: 100%;
  padding: clamp(0.9rem, 2.4vw, 1.35rem);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 0.75rem;
  transition: transform 280ms var(--ease-out);
}

.motif--kolehiyohoo {
  background-color: var(--color-motif-k-bg);
  color: var(--color-motif-k-accent);
}

.motif--canteena {
  background-color: var(--color-motif-c-bg);
  color: var(--color-motif-c-accent);
}

.motif--valsens {
  background-color: var(--color-motif-v-bg);
  color: var(--color-motif-v-accent);
}

.motif-window {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 0.75rem;
  border-radius: 12px;
  border: 1px solid var(--color-border);
}

.motif--kolehiyohoo .motif-window {
  background-color: var(--color-motif-k-card);
}

.motif--canteena .motif-window {
  background-color: var(--color-motif-c-card);
}

.motif--valsens .motif-window {
  background-color: var(--color-motif-v-card);
}

.motif-search {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.42rem 0.65rem;
  border-radius: 9999px;
  border: 1px solid var(--color-motif-k-line);
}

.motif-grid-k {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}

.motif-tile {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: 0.55rem;
  border-radius: 9px;
  border: 1px solid var(--color-border);
}

.motif-tile--wide {
  grid-column: span 2;
  flex-direction: row;
  align-items: center;
  gap: 0.5rem;
}

.motif-icon-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.65rem;
  height: 1.65rem;
  border-radius: 8px;
  background-color: var(--color-motif-k-bg);
  color: var(--color-motif-k-accent);
}

.motif-icon-pill--c {
  background-color: var(--color-motif-c-bg);
  color: var(--color-motif-c-accent);
}

.motif-icon-pill--v {
  background-color: var(--color-motif-v-bg);
  color: var(--color-motif-v-accent);
}

.motif-valsens-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.6rem;
  border-radius: 9999px;
  background-color: var(--color-motif-v-bg);
  border: 1px solid var(--color-motif-v-line);
}

.motif-valsens-arena {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  border-radius: 9px;
  border: 1px solid var(--color-border);
  padding: 0.5rem;
}

.motif-reticle-ring {
  width: 2.1rem;
  height: 2.1rem;
  border-radius: 9999px;
  border: 1.5px dashed var(--color-motif-v-line);
}

.motif-reticle-dot {
  position: absolute;
  top: calc(50% - 0.72rem);
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background-color: currentColor;
}

.motif-valsens-metrics {
  display: flex;
  gap: 0.55rem;
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 600;
  color: var(--color-ink-secondary);
}

.motif-bar {
  display: block;
  height: 6px;
  border-radius: 9999px;
  background-color: currentColor;
  opacity: 0.2;
}

.motif-bar--wide {
  width: 58%;
}

.motif-bar--mid {
  width: 72%;
}

.motif-bar--short {
  width: 44%;
  opacity: 0.12;
}

.motif-bar--full {
  width: 90%;
}

.motif-bar--flex {
  flex: 1;
}

.motif-dot-row {
  display: inline-flex;
  gap: 4px;
}

.motif-dot-row span {
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background-color: currentColor;
  opacity: 0.35;
}

.motif-queue-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.motif-queue-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.6rem;
  border-radius: 9999px;
  background-color: var(--color-motif-c-bg);
  border: 1px solid var(--color-motif-c-line);
}

.motif-queue-num {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
}

.motif-lanes {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.45rem;
}

.motif-lane {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 0.45rem;
  padding: 0.5rem;
  border-radius: 9px;
  border: 1px solid var(--color-border);
}

.motif-lane--ready {
  border-color: var(--color-motif-c-line);
}

.motif-lane-label {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.01em;
  color: var(--color-ink-secondary);
}

.motif-wordmark {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: currentColor;
  opacity: 0.85;
}

@media (prefers-reduced-motion: reduce) {
  .preview-img,
  .motif {
    transition: none;
    transform: none !important;
  }
}
</style>
