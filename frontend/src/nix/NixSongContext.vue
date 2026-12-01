<script setup lang="ts">
// The whole song in miniature, for the Maestro view: one thin row per track with its clips, the bar numbers,
// the loop region and the playhead. A click moves the playhead.
import { computed } from 'vue'
import { useEditorStore } from '../stores/editor'
import { clipDuration } from '../audio/timelineTypes'
import { TRACK_COLORS } from '../utils/trackColors'
import { useNixText } from './text'

const emit = defineEmits<{ seek: [sec: number] }>()
const store = useEditorStore()
const T = useNixText()

const total = computed(() => Math.max(store.totalDuration, 1))
const barSec = computed(() => (60 / (store.project.bpm || 120)) * 4)
const pct = (sec: number): string => `${(sec / total.value) * 100}%`
const colorOf = (colorId?: string): string => TRACK_COLORS.find((c) => c.id === colorId)?.baseHex ?? TRACK_COLORS[0].baseHex

const lanes = computed(() =>
  store.project.lanes.map((lane) => ({
    id: lane.id,
    name: lane.name,
    color: colorOf(lane.colorId),
    clips: lane.clips.map((c) => ({ id: c.id, left: pct(c.timelineStart), width: pct(clipDuration(c, store.project.bpm)) })),
  })),
)
const bars = computed(() => {
  const count = Math.ceil(total.value / barSec.value)
  // at most about 24 numbers: every bar, every second, every fourth...
  const every = Math.max(1, Math.ceil(count / 24))
  const out: { n: number; left: string }[] = []
  for (let i = 0; i < count; i += every) out.push({ n: i + 1, left: pct(i * barSec.value) })
  return out
})
const loop = computed(() => {
  const r = store.project.loopRegion
  return r?.enabled ? { left: pct(r.start), width: pct(r.end - r.start) } : null
})
function fmt(sec: number): string {
  return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`
}
function onClick(e: MouseEvent): void {
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  emit('seek', Math.max(0, Math.min(total.value, ((e.clientX - rect.left) / rect.width) * total.value)))
}
</script>

<template>
  <section class="flex flex-col gap-2 rounded-xl border border-border/60 bg-panel/70 p-4 shadow-sm" :aria-label="T.maestro.context">
    <div class="flex items-baseline justify-between gap-3">
      <h2 class="text-sm font-semibold text-text">{{ T.maestro.context }}</h2>
      <span class="text-xs tabular-nums text-text-dim">{{ T.maestro.tracks.replace('{n}', String(lanes.length)) }} · {{ fmt(store.totalDuration) }}</span>
    </div>
    <div class="flex gap-3">
      <div class="flex w-24 shrink-0 flex-col gap-1 pt-6">
        <div v-for="lane in lanes" :key="lane.id" class="flex h-5 items-center gap-1.5">
          <span class="h-2.5 w-2.5 shrink-0 rounded-[3px]" :style="{ background: lane.color }" aria-hidden="true"></span>
          <span class="truncate text-xs text-text-dim">{{ lane.name }}</span>
        </div>
      </div>
      <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events -->
      <div class="relative min-w-0 flex-1 cursor-pointer" @click="onClick">
        <div class="relative h-5">
          <span v-for="b in bars" :key="b.n" class="absolute top-0 text-[11px] tabular-nums text-text-dim" :style="{ left: b.left }">{{ b.n }}</span>
        </div>
        <div class="relative mt-1 flex flex-col gap-1">
          <div v-if="loop" class="absolute -top-1 -bottom-1 rounded-md border border-accent1/70 bg-accent1/15" :style="loop" aria-hidden="true"></div>
          <div v-for="lane in lanes" :key="lane.id" class="relative h-5 rounded-sm bg-panel-2/50">
            <div v-for="c in lane.clips" :key="c.id" class="absolute top-[3px] bottom-[3px] rounded-[3px] opacity-90" :style="{ left: c.left, width: c.width, background: lane.color }"></div>
          </div>
          <div class="absolute -top-6 -bottom-1 w-px bg-text" :style="{ left: pct(store.playheadSec) }" aria-hidden="true"><span class="absolute -top-1 -left-[3px] h-[7px] w-[7px] rounded-full bg-text"></span></div>
        </div>
      </div>
    </div>
  </section>
</template>
