import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

export type ProjectsViewMode = 'cube' | 'grid'

const STORAGE_KEY = 'portfolio-projects-view'

function readInitialMode(): ProjectsViewMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'grid' || saved === 'cube') {
      return saved
    }
  } catch {
    // Ignore storage access errors
  }
  return 'cube'
}

const projectsViewMode = ref<ProjectsViewMode>(readInitialMode())

export function useProjectsViewMode() {
  const route = useRoute()

  const isCubeShowcaseActive = computed(
    () => route.path === '/projects' && projectsViewMode.value === 'cube',
  )

  function setProjectsViewMode(mode: ProjectsViewMode): void {
    projectsViewMode.value = mode
    try {
      localStorage.setItem(STORAGE_KEY, mode)
    } catch {
      // Ignore storage access errors
    }
  }

  return {
    projectsViewMode,
    isCubeShowcaseActive,
    setProjectsViewMode,
  }
}
