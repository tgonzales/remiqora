// The NiX Studio theme choice: dark (the default) or light. The colours themselves are in brand/theme.css;
// this only sets data-theme on <html> and remembers the choice. The attribute is also set before the first
// paint by a line the brand's Vite plugin puts into index.html, so a light-theme user sees no dark flash.
import { ref } from 'vue'

export type NixTheme = 'dark' | 'light'
const KEY = 'nix_theme'

function stored(): NixTheme {
  try {
    return localStorage.getItem(KEY) === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

export const theme = ref<NixTheme>(stored())

function apply(value: NixTheme): void {
  if (value === 'light') document.documentElement.dataset.theme = 'light'
  else delete document.documentElement.dataset.theme
}
apply(theme.value)

export function setTheme(value: NixTheme): void {
  theme.value = value
  apply(value)
  try {
    localStorage.setItem(KEY, value)
  } catch {
    /* a private window: the choice lasts until the page closes */
  }
  // drawings on canvases read their colours when they are drawn: ask them to draw again
  window.dispatchEvent(new Event('resize'))
}

export function toggleTheme(): void {
  setTheme(theme.value === 'dark' ? 'light' : 'dark')
}
