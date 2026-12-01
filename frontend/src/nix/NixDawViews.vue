<script setup lang="ts">
// The switch between the DAW's views, in the header while a project is open.
import { DAW_VIEWS, useDawView } from './dawView'
import { useNixText } from './text'

const { view, available, linkTo } = useDawView()
const T = useNixText()
const ICONS: Record<string, string> = {
  editor: 'M3 12h3l2-6 3 12 3-9 2 5h5',
  mixer: 'M6 4v16M12 4v16M18 4v16M4 9h4M10 15h4M16 7h4',
  maestro: 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8ZM18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z',
}
</script>

<template>
  <nav
    v-if="available"
    class="ms-2 hidden items-center self-center rounded-xl border border-border bg-panel p-1 md:flex lg:ms-6"
    :aria-label="T.views.label"
  >
    <router-link
      v-for="v in DAW_VIEWS"
      :key="v"
      :to="linkTo(v)"
      replace
      class="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1 lg:px-4"
      :class="view === v ? 'bg-accent1-strong text-white shadow-sm' : 'text-text-dim hover:bg-panel-2 hover:text-text'"
      :aria-current="view === v ? 'page' : undefined"
    >
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="ICONS[v]" /></svg>
      {{ T.views[v] }}
    </router-link>
  </nav>
</template>
