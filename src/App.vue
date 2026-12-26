<script setup lang="ts">
import { RouterView } from 'vue-router'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import AmbientRubiksCube from '@/components/ui/AmbientRubiksCube.vue'
import { useTheme } from '@/composables/useTheme'

useTheme()
</script>

<template>
  <div class="relative flex min-h-[100svh] flex-col overflow-x-clip">
    <AmbientRubiksCube />

    <AppHeader />

    <main class="relative z-10 flex-1">
      <RouterView v-slot="{ Component, route }">
        <Transition name="route" mode="out-in">
          <component :is="Component" :key="route.path" />
        </Transition>
      </RouterView>
    </main>

    <AppFooter class="relative z-10" />
  </div>
</template>
