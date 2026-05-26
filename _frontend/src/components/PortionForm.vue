<script setup lang="ts">
import { ref, computed } from 'vue'
import type { FoodGroup } from '@/types'
import { useFoodEntries } from '@/composables/useFoodEntries'
import { useDateNavigation } from '@/composables/useDateNavigation'
import ModalSheet from './ui/ModalSheet.vue'
import AppButton from './ui/AppButton.vue'
import FormLabel from './ui/FormLabel.vue'
import FormInput from './ui/FormInput.vue'

const props = defineProps<{ group: FoodGroup; consumedPct: number }>()
const emit = defineEmits<{ logged: []; close: [] }>()

const { logPortion } = useFoodEntries()
const { currentDateString } = useDateNavigation()

const input = ref('')

// REQ-30: 0 < x ≤ 1 → decimal, x > 1 → direct percentage
const pct = computed<number | null>(() => {
  const n = parseFloat(input.value)
  if (isNaN(n) || n <= 0) return null
  return n <= 1 ? n : n / 100
})

const displayPct = computed(() => (pct.value != null ? Math.round(pct.value * 100) : null))
const remaining = computed(() => Math.max(0, 1 - props.consumedPct))
const overLimit = computed(() => pct.value != null && props.consumedPct + pct.value > 1)

function submit() {
  if (!pct.value) return
  logPortion(props.group, currentDateString.value, pct.value)
  emit('logged')
}
</script>

<template>
  <ModalSheet
    title="Log Portion"
    :subtitle="`${group.name} · ${Math.round(group.totalWeight)}g batch`"
    @close="emit('close')"
  >
    <div class="px-5 py-6 space-y-4">
      <div>
        <FormLabel class="mb-1">Amount consumed</FormLabel>
        <FormInput
          v-model="input"
          class="w-full text-2xl font-black"
          inputmode="decimal"
          placeholder="0.5 or 50"
          autofocus
        />
        <div class="flex items-center justify-between mt-2">
          <span class="text-[10px] text-gray-400">0.5 = 50% · 50 = 50%</span>
          <span v-if="displayPct != null" class="text-sm font-bold">{{ displayPct }}%</span>
        </div>
      </div>

      <div class="text-xs text-gray-500 space-y-1">
        <div>Already consumed: {{ Math.round(consumedPct * 100) }}%</div>
        <div>Remaining: {{ Math.round(remaining * 100) }}%</div>
      </div>

      <!-- REQ-30: warning if over 100%, not blocked -->
      <div v-if="overLimit" class="text-sm text-amber-600 bg-amber-50 px-3 py-2">
        Warning: this exceeds 100% of the batch total.
      </div>

      <AppButton :disabled="!pct" @click="submit">
        Log {{ displayPct != null ? displayPct + '%' : '' }}
      </AppButton>
    </div>
  </ModalSheet>
</template>
