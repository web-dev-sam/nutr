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
        <div class="absolute inset-0 border border-white/30" />
        <div class="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-white" />
        <div class="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-white" />
        <div class="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-white" />
        <div class="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-white" />
      </div>
    </div>

    <div v-if="!scanning && !error" class="absolute inset-0 flex items-center justify-center">
      <span class="text-white/60 text-sm">Starting camera…</span>
    </div>

    <div v-if="error" class="absolute bottom-24 left-5 right-5 bg-red-500 text-white p-3 text-sm text-center">
      {{ error }}
    </div>

    <button
      class="absolute top-12 right-5 text-white bg-black/50 p-2"
      @click="emit('close')"
    >
      <IcnX class="w-6 h-6" />
    </button>

    <div
      class="absolute bottom-0 left-0 right-0 py-6 flex justify-center"
      style="background: linear-gradient(transparent, rgba(0,0,0,0.7))"
    >
      <span class="text-white/60 text-xs uppercase tracking-widest">Point at barcode</span>
    </div>
  </div>
</template>
