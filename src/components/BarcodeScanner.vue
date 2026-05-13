<script setup lang="ts">
import { onMounted } from 'vue'
import { useBarcodeScanner } from '@/composables/useBarcodeScanner'
import { useOpenFoodFacts } from '@/composables/useOpenFoodFacts'
import type { NutritionData } from '@/types'

const emit = defineEmits<{
  (e: 'detected', data: NutritionData): void
  (e: 'notFound', barcode: string): void
}>()

const { videoRef, scanning, error, startScanning, stopScanning } = useBarcodeScanner()
const { loading, fetchByBarcode } = useOpenFoodFacts()

onMounted(() => {
  startScanning(async (barcode) => {
    stopScanning()
    const data = await fetchByBarcode(barcode)
    if (data) {
      emit('detected', data)
    } else {
      emit('notFound', barcode)
    }
  })
})
</script>

<template>
  <div class="relative overflow-hidden rounded-2xl" style="background: rgba(0, 0, 0, 0.15)">
    <video ref="videoRef" class="w-full" playsinline muted />

    <div
      v-if="scanning && !loading"
      class="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      <div
        class="h-40 w-64 rounded-xl"
        style="border: 2px solid rgba(255, 255, 255, 0.6); box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.35)"
      />
    </div>

    <div
      v-if="loading"
      class="absolute inset-0 flex items-center justify-center"
      style="background: rgba(0, 0, 0, 0.55)"
    >
      <span class="font-medium text-white">Looking up product…</span>
    </div>

    <div
      v-if="error"
      class="absolute inset-0 flex items-center justify-center p-6"
      style="background: rgba(0, 0, 0, 0.35)"
    >
      <span class="text-center text-white">{{ error }}</span>
    </div>

    <div
      v-if="!scanning && !loading && !error"
      class="absolute inset-0 flex items-center justify-center"
    >
      <span style="color: rgba(255, 255, 255, 0.6)">Starting camera…</span>
    </div>
  </div>
</template>
