<script setup lang="ts">
import { onMounted } from 'vue'
import { useBarcodeScanner } from '@/composables/useBarcodeScanner'
import IcnX from '~icons/lucide/x'

const emit = defineEmits<{
  scan: [barcode: string]
  close: []
}>()

const { videoRef, scanning, error, startScanning, stopScanning } = useBarcodeScanner()

onMounted(() => {
  startScanning((barcode) => {
    stopScanning()
    emit('scan', barcode)
  })
})
</script>

<template>
  <div class="fixed inset-0 z-[100] bg-black flex flex-col">
    <video ref="videoRef" class="flex-1 w-full object-cover" playsinline muted />

    <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
      <div class="relative w-64 h-40">
        <div class="absolute inset-0 rounded-2xl ring-1 ring-white/25" />
        <div class="absolute top-0 left-0 size-8 rounded-tl-2xl border-t-[3px] border-l-[3px] border-white" />
        <div class="absolute top-0 right-0 size-8 rounded-tr-2xl border-t-[3px] border-r-[3px] border-white" />
        <div class="absolute bottom-0 left-0 size-8 rounded-bl-2xl border-b-[3px] border-l-[3px] border-white" />
        <div class="absolute bottom-0 right-0 size-8 rounded-br-2xl border-b-[3px] border-r-[3px] border-white" />
      </div>
    </div>

    <div v-if="!scanning && !error" class="absolute inset-0 flex items-center justify-center">
      <span class="text-white/60 text-sm">Starting camera…</span>
    </div>

    <div v-if="error" role="alert" class="absolute bottom-24 left-5 right-5 rounded-lg bg-destructive px-3 py-2.5 text-sm text-center text-destructive-foreground shadow-lg">
      {{ error }}
    </div>

    <button
      class="absolute top-12 right-5 flex size-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md transition-colors duration-100 hover:bg-black/60 outline-none focus-visible:ring-2 focus-visible:ring-white"
      aria-label="Close scanner"
      @click="emit('close')"
    >
      <IcnX class="size-5" />
    </button>

    <div
      class="absolute bottom-0 left-0 right-0 py-6 flex justify-center"
      style="background: linear-gradient(transparent, rgba(0,0,0,0.7))"
    >
      <span class="text-white/70 text-sm font-medium">Point at barcode</span>
    </div>
  </div>
</template>
