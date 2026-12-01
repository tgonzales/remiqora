<script setup lang="ts">
// The DAW's Maestro view: the AI arranger as a page. Upstream's arranger panel (AiPartPanel) keeps all of its
// logic; the editor page teleports its form into #nix-maestro-form and its jobs into #nix-maestro-results, and
// this page lays them out with the song in miniature above the variants and suggestions beside them.
import { computed, ref } from 'vue'
import { useEditorStore } from '../stores/editor'
import { useAiPartsStore } from '../stores/aiParts'
import NixSongContext from './NixSongContext.vue'
import { suggestedCaption } from './maestroBus'
import { useNixText } from './text'

const emit = defineEmits<{ seek: [sec: number] }>()
const store = useEditorStore()
const ai = useAiPartsStore()
const T = useNixText()
const tab = ref<'suggestions' | 'history'>('suggestions')

const jobs = computed(() => ai.jobs.filter((j) => j.session === store.session))
const history = computed(() =>
  jobs.value.map((j) => ({
    id: j.id,
    what: j.request.caption || j.request.track || j.request.mode,
    state:
      j.status === 'failed' || j.status === 'cancelled' ? T.value.maestro.failed
      : j.status !== 'done' ? T.value.maestro.running
      : j.kept != null ? T.value.maestro.kept
      : T.value.maestro.pending,
    tone: j.status === 'failed' || j.status === 'cancelled' ? 'text-status-failed' : j.kept != null ? 'text-status-done' : 'text-text-dim',
  })),
)
</script>

<template>
  <div class="flex min-h-0 min-w-0 flex-1 gap-3">
    <!-- the request: upstream's arranger form lands here -->
    <div id="nix-maestro-form" class="flex min-h-0 w-[26rem] shrink-0 flex-col gap-3 overflow-y-auto"></div>

    <div class="flex min-h-0 min-w-0 flex-1 flex-col gap-3 overflow-y-auto">
      <NixSongContext @seek="(sec) => emit('seek', sec)" />
      <section class="flex min-h-[12rem] flex-1 flex-col gap-3 rounded-xl border border-border/60 bg-panel/70 p-4 shadow-sm" :aria-label="T.maestro.variants">
        <h2 class="text-sm font-semibold text-text">{{ T.maestro.variants }}</h2>
        <p v-if="!jobs.length" class="m-auto max-w-md text-center text-sm text-text-dim">{{ T.maestro.noVariants }}</p>
        <!-- the arranger's job cards land here -->
        <div id="nix-maestro-results" class="min-w-0"></div>
      </section>
    </div>

    <aside class="flex w-[19rem] shrink-0 flex-col gap-3 overflow-y-auto rounded-xl border border-border/60 bg-panel/70 p-3 shadow-sm">
      <div class="flex rounded-lg border border-border bg-panel-2 p-0.5" role="tablist">
        <button
          v-for="k in (['suggestions', 'history'] as const)"
          :key="k"
          type="button"
          role="tab"
          class="min-h-9 flex-1 rounded-md text-sm font-medium transition-colors"
          :class="tab === k ? 'bg-accent1-strong text-white' : 'text-text-dim hover:text-text'"
          :aria-selected="tab === k"
          @click="tab = k"
        >{{ T.maestro[k] }}</button>
      </div>

      <template v-if="tab === 'suggestions'">
        <p class="px-1 text-xs text-text-dim">{{ T.maestro.suggestionHint }}</p>
        <button
          v-for="s in T.maestro.items"
          :key="s.title"
          type="button"
          class="flex min-h-11 items-center gap-3 rounded-lg border border-border/70 bg-panel-2/50 px-3 py-2 text-left text-sm text-text transition-colors hover:border-accent1/60 hover:bg-panel-2"
          :title="s.text"
          @click="suggestedCaption = s.text"
        >
          <svg class="shrink-0 text-accent1" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8Z" /></svg>
          <span class="min-w-0 flex-1">{{ s.title }}</span>
          <svg class="shrink-0 text-text-dim" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
        </button>
      </template>
      <template v-else>
        <p v-if="!history.length" class="px-1 py-4 text-center text-sm text-text-dim">{{ T.maestro.noHistory }}</p>
        <div v-for="h in history" :key="h.id" class="flex items-center gap-2 rounded-lg border border-border/70 bg-panel-2/50 px-3 py-2 text-sm">
          <span class="min-w-0 flex-1 truncate text-text">{{ h.what }}</span>
          <span class="shrink-0 text-xs" :class="h.tone">{{ h.state }}</span>
        </div>
      </template>
    </aside>
  </div>
</template>
