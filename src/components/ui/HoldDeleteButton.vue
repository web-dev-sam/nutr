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
    class="relative inline-flex items-center justify-center overflow-hidden rounded-md bg-destructive/10 font-medium transition-colors duration-100 outline-none select-none touch-none focus-visible:ring-2 focus-visible:ring-destructive/40 disabled:pointer-events-none disabled:opacity-50"
    :class="[
      size === 'xs' ? 'h-7 px-2 text-xs' : 'h-8 px-2.5 text-[0.8125rem]',
      progress > 50 ? 'text-destructive-foreground' : 'text-destructive',
    ]"
    @pointerdown="startHold"
    @pointerup="reset"
    @pointerleave="reset"
    @pointercancel="reset"
    @contextmenu.prevent
    @click.stop
  >
    <span
      class="absolute inset-0 bg-destructive origin-left"
      :style="{ transform: `scaleX(${progress / 100})` }"
    />
    <span class="relative z-10 flex items-center gap-1.5">
      <slot />
    </span>
  </button>
</template>
