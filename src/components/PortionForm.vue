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

// Default to the whole batch (1 = 100%): the common case is a single tap on Log.
const input = ref('1')

// REQ-30: 0 < x ≤ 1 → decimal, x > 1 → direct percentage
const pct = computed<number | null>(() => {
  const n = parseFloat(input.value)
  if (isNaN(n) || n <= 0) return null
  return n <= 1 ? n : n / 100
})

const displayPct = computed(() => (pct.value != null ? Math.round(pct.value * 100) : null))
const batchWeight = computed(() => props.group.members.reduce((s, m) => s + m.amountEaten, 0))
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
    :subtitle="`${group.name} · ${Math.round(batchWeight)}g batch`"
    @close="emit('close')"
  >
    <div class="px-5 py-6 space-y-4">
      <div>
        <FormLabel class="mb-2">Amount consumed</FormLabel>
        <FormInput
          v-model="input"
          class="w-full font-semibold"
          inputmode="decimal"
          placeholder="0.5 or 50"
          autofocus
        />
        <div class="flex items-center justify-between mt-2">
          <span class="text-xs text-muted-foreground">0.5 = 50% · 50 = 50%</span>
          <span v-if="displayPct != null" class="text-sm font-medium tabular-nums">{{ displayPct }}%</span>
        </div>
      </div>

      <!-- REQ-30: warning if over 100%, not blocked -->
      <div v-if="overLimit" role="alert" class="rounded-md bg-warning/10 px-3 py-2 text-sm text-warning">
        Warning: this exceeds 100% of the batch total.
      </div>

      <AppButton :disabled="!pct" @click="submit">
        Log {{ displayPct != null ? displayPct + '%' : '' }}
      </AppButton>
    </div>
  </ModalSheet>
</template>
