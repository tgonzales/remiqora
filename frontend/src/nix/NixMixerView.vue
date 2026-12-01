<script setup lang="ts">
// The DAW's Mixer view: every track as a channel strip, side by side, with the master at the end. A click on a
// channel opens its effects (upstream's ChannelStrip, unchanged) in the column on the right.
import { computed, ref } from 'vue'
import { useEditorStore } from '../stores/editor'
import { TRACK_COLORS } from '../utils/trackColors'
import { defaultChannelSettings, defaultMasterSettings } from '../audio/mixerEngine'
import type { ChannelSettings } from '../audio/mixerEngine'
import ChannelStrip from '../components/shared/ChannelStrip.vue'
import NixFader from './NixFader.vue'
import { useNixText } from './text'

type Level = { peak: number; clipping: boolean; peakL: number; peakR: number }
const props = defineProps<{ laneLevels: Level[]; masterLevel: Level }>()

const store = useEditorStore()
const T = useNixText()
const MASTER = '__master__'
const picked = ref<string | null>(null)
const selectedId = computed(() => {
  if (picked.value === MASTER) return MASTER
  const id = picked.value ?? store.selectedLaneId
  return store.project.lanes.some((l) => l.id === id) ? id : (store.project.lanes[0]?.id ?? MASTER)
})

const FX = ['eq', 'comp', 'filter', 'chorus', 'delay', 'reverb', 'distortion', 'bitcrusher'] as const
type Fx = (typeof FX)[number]
/** Whether a module changes the sound right now: the three that are always in the chain count once they are off zero. */
function fxOn(s: Omit<ChannelSettings, 'pan' | 'muted' | 'solo'>, fx: Fx): boolean {
  if (fx === 'eq') return s.eq.low !== 0 || s.eq.mid !== 0 || s.eq.high !== 0
  if (fx === 'comp') return s.comp.ratio > 1
  if (fx === 'reverb') return s.reverb.mix > 0
  return s[fx].enabled
}
const colorOf = (colorId?: string): string => TRACK_COLORS.find((c) => c.id === colorId)?.baseHex ?? TRACK_COLORS[0].baseHex
const db = (volume: number): string => (volume <= 0.001 ? '−∞ dB' : `${(20 * Math.log10(volume)).toFixed(1).replace('-', '−')} dB`)
const meter = (peak: number): string => `${Math.min(100, Math.pow(peak || 0, 0.5) * 100)}%`
const panText = (pan: number): string => (Math.abs(pan) < 0.01 ? T.value.mixer.center : `${pan < 0 ? 'L' : 'R'} ${Math.round(Math.abs(pan) * 100)}`)

const strips = computed(() =>
  store.project.lanes.map((lane, i) => ({
    id: lane.id,
    name: lane.name,
    color: colorOf(lane.colorId),
    settings: lane.settings,
    level: props.laneLevels[i] ?? { peak: 0, clipping: false, peakL: 0, peakR: 0 },
    inserts: FX.map((fx) => ({ fx, on: fxOn(lane.settings, fx) })),
  })),
)
const masterInserts = computed(() => FX.map((fx) => ({ fx, on: fxOn(store.project.master, fx) })))

function patchLane(id: string, patch: Partial<ChannelSettings>, commit = false): void {
  const lane = store.project.lanes.find((l) => l.id === id)
  if (lane) store.updateLaneSettings(id, { ...lane.settings, ...patch }, commit)
}
function select(id: string): void {
  picked.value = id
  if (id !== MASTER) store.selectedLaneId = id
}

const selectedLane = computed(() => store.project.lanes.find((l) => l.id === selectedId.value) ?? null)
const selectedLevel = computed(() => {
  const i = store.project.lanes.findIndex((l) => l.id === selectedId.value)
  return props.laneLevels[i] ?? { peak: 0, clipping: false }
})
const masterAsChannel = computed<ChannelSettings>({
  get: () => ({ ...store.project.master, pan: 0, muted: false, solo: false }),
  set: (v) => {
    const { pan: _pan, muted: _muted, solo: _solo, ...rest } = v
    store.updateMasterSettings(rest, false)
  },
})
</script>

<template>
  <div class="flex min-h-0 min-w-0 flex-1 gap-3">
    <section class="flex min-h-0 min-w-0 flex-1 flex-col rounded-xl border border-border/60 bg-panel/70 shadow-sm" :aria-label="T.mixer.title">
      <p class="border-b border-border/60 px-4 py-2 text-xs text-text-dim">{{ T.mixer.hint }}</p>
      <div v-if="!strips.length" class="flex flex-1 items-center justify-center p-8 text-sm text-text-dim">{{ T.mixer.empty }}</div>
      <div class="flex min-h-0 flex-1 gap-2 overflow-x-auto p-3">
        <article
          v-for="s in strips"
          :key="s.id"
          class="flex w-[8.25rem] shrink-0 flex-col overflow-hidden rounded-lg border bg-panel-2/60 transition-colors"
          :class="selectedId === s.id ? 'border-accent1 shadow-[0_0_0_1px_var(--color-accent1)]' : 'border-border/70'"
          :aria-label="s.name"
        >
          <button
            type="button"
            class="flex min-h-11 items-center gap-2 border-b border-border/60 px-2.5 py-2 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent1"
            :aria-pressed="selectedId === s.id"
            @click="select(s.id)"
          >
            <span class="h-3 w-3 shrink-0 rounded-[4px]" :style="{ background: s.color }" aria-hidden="true"></span>
            <span class="min-w-0 flex-1 truncate text-sm font-semibold text-text">{{ s.name }}</span>
          </button>

          <!-- the eight modules: lit when they change the sound; a click opens the channel's rack -->
          <button type="button" class="flex flex-col gap-0.5 border-b border-border/60 p-2 text-left" :aria-label="`${s.name}: ${T.mixer.effects}`" @click="select(s.id)">
            <span
              v-for="ins in s.inserts"
              :key="ins.fx"
              class="flex items-center gap-1.5 truncate rounded px-1.5 py-0.5 text-[11.5px] font-medium"
              :class="ins.on ? 'bg-accent1/15 text-accent' : 'text-text-dim'"
            ><span class="h-1.5 w-1.5 shrink-0 rounded-full" :class="ins.on ? 'bg-accent1' : 'bg-border'" aria-hidden="true"></span>{{ T.mixer.fx[ins.fx] }}</span>
          </button>

          <label class="flex flex-col gap-1 border-b border-border/60 px-2.5 py-2 text-[11px] text-text-dim">
            <span class="flex justify-between"><span>{{ T.mixer.pan }}</span><span class="tabular-nums text-text">{{ panText(s.settings.pan) }}</span></span>
            <input
              type="range" min="-1" max="1" step="0.01" class="w-full"
              :value="s.settings.pan"
              :aria-label="`${s.name}: ${T.mixer.pan}`"
              @input="patchLane(s.id, { pan: Number(($event.target as HTMLInputElement).value) })"
              @change="store.commitSnapshot()"
              @dblclick="patchLane(s.id, { pan: 0 }, true)"
            />
          </label>

          <div class="flex min-h-[9rem] flex-1 justify-center gap-3 px-2 pt-4 pb-2">
            <NixFader
              class="h-full"
              :model-value="s.settings.volume"
              :label="`${s.name}: ${T.mixer.volume}`"
              :value-text="db(s.settings.volume)"
              @update:model-value="(v) => patchLane(s.id, { volume: v })"
              @commit="store.commitSnapshot()"
            />
            <div class="flex gap-[3px]" role="meter" :aria-label="s.name" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="Math.round(Math.min(1, s.level.peak || 0) * 100)">
              <div class="flex h-full w-1.5 items-end overflow-hidden rounded-sm bg-bg/70"><div class="w-full transition-[height] duration-75" :class="s.level.clipping ? 'bg-status-failed' : 'bg-status-done'" :style="{ height: meter(s.level.peakL ?? s.level.peak) }"></div></div>
              <div class="flex h-full w-1.5 items-end overflow-hidden rounded-sm bg-bg/70"><div class="w-full transition-[height] duration-75" :class="s.level.clipping ? 'bg-status-failed' : 'bg-status-done'" :style="{ height: meter(s.level.peakR ?? s.level.peak) }"></div></div>
            </div>
          </div>

          <p class="pb-2 text-center text-xs tabular-nums text-text">{{ db(s.settings.volume) }}</p>
          <div class="flex gap-1.5 px-2.5 pb-2.5">
            <button
              type="button"
              class="h-8 flex-1 rounded-md border text-xs font-bold"
              :class="s.settings.muted ? 'border-status-failed bg-status-failed/20 text-status-failed' : 'border-border text-text-dim hover:bg-panel'"
              :aria-pressed="s.settings.muted"
              :aria-label="`${s.name}: ${T.mixer.mute}`"
              @click="patchLane(s.id, { muted: !s.settings.muted }, true)"
            >M</button>
            <button
              type="button"
              class="h-8 flex-1 rounded-md border text-xs font-bold"
              :class="s.settings.solo ? 'border-status-queued bg-status-queued/20 text-status-queued' : 'border-border text-text-dim hover:bg-panel'"
              :aria-pressed="s.settings.solo"
              :aria-label="`${s.name}: ${T.mixer.solo}`"
              @click="patchLane(s.id, { solo: !s.settings.solo }, true)"
            >S</button>
          </div>
          <div class="h-1 shrink-0" :style="{ background: s.color }" aria-hidden="true"></div>
        </article>

        <!-- the master: the same strip without pan, mute and solo -->
        <article
          class="ms-auto flex w-[8.25rem] shrink-0 flex-col overflow-hidden rounded-lg border bg-panel-2/60"
          :class="selectedId === MASTER ? 'border-accent1 shadow-[0_0_0_1px_var(--color-accent1)]' : 'border-border/70'"
          :aria-label="T.mixer.master"
        >
          <button type="button" class="flex min-h-11 items-center gap-2 border-b border-border/60 px-2.5 py-2 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent1" :aria-pressed="selectedId === MASTER" @click="select(MASTER)">
            <span class="h-3 w-3 shrink-0 rounded-[4px] bg-text" aria-hidden="true"></span>
            <span class="min-w-0 flex-1 truncate text-sm font-semibold text-text">{{ T.mixer.master }}</span>
          </button>
          <button type="button" class="flex flex-col gap-0.5 border-b border-border/60 p-2 text-left" :aria-label="`${T.mixer.master}: ${T.mixer.effects}`" @click="select(MASTER)">
            <span v-for="ins in masterInserts" :key="ins.fx" class="flex items-center gap-1.5 truncate rounded px-1.5 py-0.5 text-[11.5px] font-medium" :class="ins.on ? 'bg-accent1/15 text-accent' : 'text-text-dim'"><span class="h-1.5 w-1.5 shrink-0 rounded-full" :class="ins.on ? 'bg-accent1' : 'bg-border'" aria-hidden="true"></span>{{ T.mixer.fx[ins.fx] }}</span>
          </button>
          <div class="flex min-h-[9rem] flex-1 justify-center gap-3 px-2 pt-4 pb-2">
            <NixFader
              class="h-full"
              :model-value="store.project.master.volume"
              :label="`${T.mixer.master}: ${T.mixer.volume}`"
              :value-text="db(store.project.master.volume)"
              @update:model-value="(v) => store.updateMasterSettings({ ...store.project.master, volume: v }, false)"
              @commit="store.commitSnapshot()"
            />
            <div class="flex gap-[3px]" role="meter" :aria-label="T.mixer.master" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="Math.round(Math.min(1, masterLevel.peak || 0) * 100)">
              <div class="flex h-full w-1.5 items-end overflow-hidden rounded-sm bg-bg/70"><div class="w-full transition-[height] duration-75" :class="masterLevel.clipping ? 'bg-status-failed' : 'bg-status-done'" :style="{ height: meter(masterLevel.peakL) }"></div></div>
              <div class="flex h-full w-1.5 items-end overflow-hidden rounded-sm bg-bg/70"><div class="w-full transition-[height] duration-75" :class="masterLevel.clipping ? 'bg-status-failed' : 'bg-status-done'" :style="{ height: meter(masterLevel.peakR) }"></div></div>
            </div>
          </div>
          <p class="pb-3 text-center text-xs tabular-nums text-text">{{ db(store.project.master.volume) }}</p>
          <div class="h-1 shrink-0 bg-text" aria-hidden="true"></div>
        </article>
      </div>
    </section>

    <!-- the selected channel's rack: upstream's strip, with every module and its controls -->
    <aside class="flex w-[24rem] shrink-0 flex-col gap-2 overflow-y-auto rounded-xl border border-border/60 bg-panel/70 p-3 shadow-sm" :aria-label="T.mixer.inspector">
      <ChannelStrip
        v-if="selectedId === MASTER"
        :model-value="masterAsChannel"
        :label="T.mixer.master"
        @update:model-value="(v) => (masterAsChannel = v)"
        @commit="store.commitSnapshot()"
        @reset="store.updateMasterSettings(defaultMasterSettings())"
      />
      <ChannelStrip
        v-else-if="selectedLane"
        :key="selectedLane.id"
        :model-value="selectedLane.settings"
        :label="selectedLane.name"
        show-pan-mute-solo
        show-meter
        :level="selectedLevel.peak || 0"
        :clipping="selectedLevel.clipping || false"
        @update:model-value="(v) => store.updateLaneSettings(selectedLane!.id, v, false)"
        @commit="store.commitSnapshot()"
        @reset="store.updateLaneSettings(selectedLane!.id, defaultChannelSettings())"
      />
    </aside>
  </div>
</template>
