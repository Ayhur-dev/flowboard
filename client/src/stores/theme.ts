import { defineStore } from 'pinia'
import { ref } from 'vue'

type Theme = 'light' | 'dark'

function readInitial(): Theme {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
}

export const useThemeStore = defineStore('theme', () => {
  const theme = ref<Theme>(readInitial())

  function apply(value: Theme) {
    theme.value = value
    document.documentElement.setAttribute('data-theme', value)
    try {
      localStorage.setItem('theme', value)
    } catch {
      return
    }
  }

  function toggle() {
    const root = document.documentElement
    root.classList.add('theme-transition')
    apply(theme.value === 'dark' ? 'light' : 'dark')
    window.setTimeout(() => root.classList.remove('theme-transition'), 400)
  }

  return { theme, toggle }
})
