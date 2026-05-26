<script setup lang="ts">
import { ref } from 'vue'

withDefaults(defineProps<{ size?: 'xs' | 'sm' }>(), { size: 'sm' })
const emit = defineEmits<{ delete: [] }>()

const progress = ref(0)
let startTime: number | null = null
let rafId: number | null = null
const DURATION = 500

function startHold(e: PointerEvent) {
  e.preventDefault()
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  startTime = Date.now()
  tick()
}

function tick() {
  if (startTime === null) return
  progress.value = Math.min(100, ((Date.now() - startTime) / DURATION) * 100)
  if (progress.value >= 100) {
    reset()
    emit('delete')
    return
  }
  rafId = requestAnimationFrame(tick)
}

function reset() {
  if (rafId) cancelAnimationFrame(rafId)
  rafId = null
  startTime = null
  progress.value = 0
}
</script>

<template>
  <button
    class="relative overflow-hidden flex items-center justify-center font-bold uppercase tracking-widest transition-colors border border-red-200 select-none touch-none"
    :class="[
      size === 'xs' ? 'gap-1.5 px-2 py-1.5 text-xs' : 'gap-1.5 px-3 py-1.5 text-xs',
      progress > 50 ? 'text-white' : 'text-red-500',
    ]"
    @pointerdown="startHold"
    @pointerup="reset"
    @pointerleave="reset"
    @pointercancel="reset"
    @contextmenu.prevent
    @click.stop
  >
    <span
      class="absolute inset-0 bg-red-500 origin-left"
      :style="{ transform: `scaleX(${progress / 100})` }"
    />
    <span class="relative z-10 flex items-center gap-1.5">
      <slot />
    </span>
  </button>
</template>
