<script setup lang="ts">
import { ref, computed } from 'vue'
import type { FoodGroup } from '@/types'
import { useFoodEntries } from '@/composables/useFoodEntries'
import { useDateNavigation } from '@/composables/useDateNavigation'
import IcnX from '~icons/lucide/x'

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
const overLimit = computed(
  () => pct.value != null && props.consumedPct + pct.value > 1,
)

function submit() {
  if (!pct.value) return
  logPortion(props.group, currentDateString.value, pct.value)
  emit('logged')
}
</script>

<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-50 flex flex-col justify-end"
      style="background: rgba(0,0,0,0.5)"
      @click.self="emit('close')"
    >
      <div class="bg-white" style="padding-bottom: env(safe-area-inset-bottom)">
        <div class="flex justify-center pt-3 pb-1">
          <div class="w-10 h-1 bg-gray-200 rounded-full" />
        </div>

        <div class="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h2 class="text-lg font-black">Log Portion</h2>
            <p class="text-xs text-gray-400 mt-0.5">{{ group.name }} · {{ Math.round(group.totalWeight) }}g batch</p>
          </div>
          <button class="p-1 -mr-1 text-gray-400 active:text-black" @click="emit('close')">
            <IcnX class="w-5 h-5" />
          </button>
        </div>

        <div class="px-5 py-6 space-y-4">
          <div>
            <label class="form-label">Amount consumed</label>
            <input
              v-model="input"
              type="text"
              inputmode="decimal"
              placeholder="0.5 or 50"
              autofocus
              class="w-full border-b-2 border-gray-200 focus:border-black pb-1.5 text-2xl font-black placeholder-gray-300 outline-none bg-transparent transition-colors"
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

          <button
            class="w-full bg-black text-white font-bold uppercase tracking-widest py-4 text-sm active:opacity-80 disabled:opacity-30 transition-opacity"
            :disabled="!pct"
            @click="submit"
          >
            Log {{ displayPct != null ? displayPct + '%' : '' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.form-label {
  display: block;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #9ca3af;
  margin-bottom: 4px;
}
</style>
