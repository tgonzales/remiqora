<script setup lang="ts">
// A vertical fader: drag the cap, or use the arrow keys. `update` fires while it moves, `commit` once when the
// gesture ends (one undo step in the editor).
import { computed, ref } from 'vue'

const props = withDefaults(defineProps<{ modelValue: number; min?: number; max?: number; step?: number; label: string; valueText?: string }>(), { min: 0, max: 1.5, step: 0.01 })
const emit = defineEmits<{ 'update:modelValue': [value: number]; commit: [] }>()

const trackEl = ref<HTMLElement | null>(null)
const dragging = ref(false)
const ratio = computed(() => Math.max(0, Math.min(1, (props.modelValue - props.min) / (props.max - props.min))))

function set(value: number): void {
  const stepped = Math.round(value / props.step) * props.step
  const clamped = Math.max(props.min, Math.min(props.max, stepped))
  if (clamped !== props.modelValue) emit('update:modelValue', Number(clamped.toFixed(4)))
}
function fromPointer(e: PointerEvent): void {
  const rect = trackEl.value?.getBoundingClientRect()
  if (!rect || !rect.height) return
  set(props.min + (1 - (e.clientY - rect.top) / rect.height) * (props.max - props.min))
}
function onDown(e: PointerEvent): void {
  dragging.value = true
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  fromPointer(e)
}
function onMove(e: PointerEvent): void {
  if (dragging.value) fromPointer(e)
}
function onUp(): void {
  if (!dragging.value) return
  dragging.value = false
  emit('commit')
}
function onKey(e: KeyboardEvent): void {
  const big = (props.max - props.min) / 10
  const moves: Record<string, number> = { ArrowUp: props.step, ArrowRight: props.step, ArrowDown: -props.step, ArrowLeft: -props.step, PageUp: big, PageDown: -big }
  if (e.key in moves) set(props.modelValue + moves[e.key])
  else if (e.key === 'Home') set(props.min)
  else if (e.key === 'End') set(props.max)
  else return
  e.preventDefault()
  emit('commit')
}
</script>

<template>
  <div
    ref="trackEl"
    class="nix-fader relative flex w-8 cursor-ns-resize touch-none justify-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1"
    role="slider"
    tabindex="0"
    aria-orientation="vertical"
    :aria-label="label"
    :aria-valuemin="min"
    :aria-valuemax="max"
    :aria-valuenow="modelValue"
    :aria-valuetext="valueText"
    @pointerdown="onDown"
    @pointermove="onMove"
    @pointerup="onUp"
    @pointercancel="onUp"
    @keydown="onKey"
  >
    <div class="h-full w-1 rounded-full bg-border"></div>
    <div class="absolute bottom-0 w-1 rounded-full bg-accent1/70" :style="{ height: `${ratio * 100}%` }"></div>
    <div class="absolute left-0 h-4 w-8 rounded-[5px] border border-border bg-text shadow-md" :style="{ bottom: `calc(${ratio * 100}% - 8px)` }">
      <div class="mx-auto mt-[6px] h-0.5 w-4 rounded bg-bg/60"></div>
    </div>
  </div>
</template>
