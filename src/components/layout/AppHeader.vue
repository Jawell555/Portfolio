<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { profile } from '@/data/profile'
import ThemeToggle from '@/components/ui/ThemeToggle.vue'

interface NavItem {
  label: string
  to: string
}

const route = useRoute()
const isScrolled = ref(false)

const navItems: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Projects', to: '/projects' },
  { label: 'Contact', to: '/contact' },
]

function updateScroll(): void {
  isScrolled.value = window.scrollY > 8
}

onMounted(() => {
  updateScroll()
  window.addEventListener('scroll', updateScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateScroll)
})
</script>

<template>
  <header
    class="site-header glass-chrome no-print"
    :class="{ 'site-header--scrolled': isScrolled }"
  >
    <div class="page-shell flex h-[var(--header-height)] items-center justify-between gap-4">
      <RouterLink
        to="/"
        class="brand-link shrink-0"
        :aria-label="`${profile.shortName} home`"
      >
        <img
          :src="profile.logo"
          :alt="`${profile.shortName} logo`"
          class="h-8 w-8 rounded-full object-cover ring-1 ring-[var(--color-border)]"
        />
        <span class="text-[0.95rem] font-semibold tracking-[-0.015em] text-[var(--color-ink)]">
          {{ profile.shortName }}
        </span>
      </RouterLink>

      <nav class="hidden sm:flex items-center gap-6 md:gap-7" aria-label="Primary navigation">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="nav-link py-1 text-[0.9375rem] font-medium no-underline"
          :aria-current="route.path === item.to ? 'page' : undefined"
        >
          {{ item.label }}
        </RouterLink>
      </nav>

      <ThemeToggle />
    </div>

    <!-- Compact inline navigation bar on narrow phones (no burger menu) -->
    <nav
      class="page-shell mobile-inline-nav flex sm:hidden items-center justify-between gap-2 pb-2.5"
      aria-label="Primary mobile navigation"
    >
      <RouterLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="nav-link py-1.5 text-[0.875rem] font-medium no-underline"
        :aria-current="route.path === item.to ? 'page' : undefined"
      >
        {{ item.label }}
      </RouterLink>
    </nav>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 40;
  padding-top: env(safe-area-inset-top, 0px);
  border-bottom: 1px solid transparent;
  transition: border-color var(--duration-ui) var(--ease-out),
    background-color var(--duration-ui) var(--ease-out);
}

.site-header--scrolled {
  border-bottom-color: var(--color-border);
}

.brand-link {
  display: inline-flex;
  align-items: center;
  gap: 0.625rem;
  text-decoration: none;
  border-radius: var(--radius-pill);
  padding: 0.25rem 0.5rem 0.25rem 0.25rem;
  margin-left: -0.25rem;
  transition: opacity var(--duration-fast) var(--ease-out),
    transform var(--duration-press) var(--ease-out);
}

.brand-link:active {
  transform: scale(0.97);
}

@media (hover: hover) and (pointer: fine) {
  .brand-link:hover {
    opacity: 0.85;
  }
}

@media (prefers-reduced-motion: reduce) {
  .brand-link:active {
    transform: none;
  }
}
</style>
