<script setup lang="ts">
import { reactive, watch, computed, ref } from 'vue'
import { useProfile } from '@/composables/useProfile'
import { useSupabase } from '@/composables/useSupabase'
import { useSupabaseSync } from '@/composables/useSupabaseSync'
import FormLabel from '@/components/ui/FormLabel.vue'
import FormInput from '@/components/ui/FormInput.vue'
import LabeledSlider from '@/components/ui/LabeledSlider.vue'
import HoldDeleteButton from '@/components/ui/HoldDeleteButton.vue'

const {
  profile,
  saveProfile,
  proteinGoal,
  proteinGoalOverride,
  fiberGoal,
  calorieGoal,
  calculatedProteinGoal,
  carbsGoalOverride,
  calculatedCarbsGoal,
  fatGoalOverride,
  calculatedFatGoal,
  waterGoalOverride,
  calculatedWaterGoal,
  tdee,
} = useProfile()

const form = reactive({ ...(profile.value ?? { weight: '70', height: '175', age: '30', gender: 0.5, activity: 0.5, goal: 0.5 }) })

watch(form, () => saveProfile({ ...form }), { deep: true })

const activityLabel = computed(() => {
  if (form.activity < 0.2) return 'Sedentary'
  if (form.activity < 0.4) return 'Light'
  if (form.activity < 0.6) return 'Moderate'
  if (form.activity < 0.8) return 'Active'
  return 'Very Active'
})

const goalLabel = computed(() => {
  if (form.goal < 0.2) return 'Cardio'
  if (form.goal < 0.4) return 'Lean'
  if (form.goal < 0.6) return 'Maintenance'
  if (form.goal < 0.8) return 'Muscle'
  return 'Bulking'
})

const genderLabel = computed(() => {
  if (form.gender < 0.3) return 'Female'
  if (form.gender > 0.7) return 'Male'
  return 'Non-binary'
})

function setProteinGoal(e: Event) {
  const val = parseInt((e.target as HTMLInputElement).value)
  proteinGoalOverride.value = !isNaN(val) && val > 0 ? val : null
}

function setFiberGoal(e: Event) {
  const val = parseInt((e.target as HTMLInputElement).value)
  if (!isNaN(val) && val > 0) fiberGoal.value = val
}

function setCarbsGoal(e: Event) {
  const val = parseInt((e.target as HTMLInputElement).value)
  carbsGoalOverride.value = !isNaN(val) && val > 0 ? val : null
}

function setFatGoal(e: Event) {
  const val = parseInt((e.target as HTMLInputElement).value)
  fatGoalOverride.value = !isNaN(val) && val > 0 ? val : null
}

function setWaterGoal(e: Event) {
  const val = parseInt((e.target as HTMLInputElement).value)
  waterGoalOverride.value = !isNaN(val) && val > 0 ? val : null
}

function setCalorieGoal(e: Event) {
  const val = parseInt((e.target as HTMLInputElement).value)
  calorieGoal.value = !isNaN(val) && val > 0 ? val : null
}

// ── Supabase advanced section ────────────────────────────────────────────────
const { supabaseUrl, supabaseAnonKey, isConfigured } = useSupabase()
const { syncStatus, syncError, lastSync, pushAllToRemote, pullAllFromRemote } = useSupabaseSync()
const advancedOpen = ref(false)

const syncLabel = computed(() => {
  if (syncStatus.value === 'syncing') return 'Syncing…'
  if (syncStatus.value === 'error') return `Error: ${syncError.value}`
  if (syncStatus.value === 'ok' && lastSync.value) {
    const mins = Math.round((Date.now() - lastSync.value.getTime()) / 60000)
    return mins < 1 ? 'Synced just now' : `Synced ${mins}m ago`
  }
  return isConfigured.value ? 'Connected' : 'Not configured'
})
</script>

<template>
  <div class="min-h-full px-5 pt-12 pb-10">
    <h1 class="text-2xl font-black mb-6">Profile</h1>

    <div class="grid grid-cols-3 gap-4 mb-8">
      <div>
        <FormLabel>Weight (kg)</FormLabel>
        <FormInput v-model="form.weight" variant="field" class="w-full" type="number" inputmode="decimal" />
      </div>
      <div>
        <FormLabel>Height (cm)</FormLabel>
        <FormInput v-model="form.height" variant="field" class="w-full" type="number" inputmode="decimal" />
      </div>
      <div>
        <FormLabel>Age</FormLabel>
        <FormInput v-model="form.age" variant="field" class="w-full" type="number" inputmode="numeric" />
      </div>
    </div>

    <LabeledSlider
      v-model="form.gender"
      label="Gender"
      :value-label="genderLabel"
      min-label="Female"
      max-label="Male"
    />

    <LabeledSlider
      v-model="form.activity"
      label="Activity Level"
      :value-label="activityLabel"
      min-label="Sedentary"
      max-label="Very Active"
    />

    <LabeledSlider
      v-model="form.goal"
      class="mb-8"
      label="Primary Focus"
      :value-label="goalLabel"
      min-label="Cardio/Lean"
      max-label="Bulking"
    />

    <div class="bg-gray-100 p-4 mb-8">
      <FormLabel class="mb-1">Daily Energy Expenditure</FormLabel>
      <div class="flex items-baseline gap-1">
        <span class="text-3xl font-black">{{ tdee.toLocaleString() }}</span>
        <span class="text-base font-bold text-gray-400">kcal</span>
      </div>
    </div>

    <div class="border-t border-gray-100 py-6">
      <FormLabel class="mb-4">Goals</FormLabel>

      <div class="flex items-center justify-between mb-5">
        <div>
          <div class="text-sm font-semibold">Calories</div>
          <div class="text-[10px] text-gray-400">TDEE: {{ tdee.toLocaleString() }}kcal</div>
        </div>
        <div class="flex items-baseline gap-1">
          <input
            type="number"
            inputmode="numeric"
            :value="calorieGoal ?? ''"
            :placeholder="tdee.toLocaleString()"
            @input="setCalorieGoal"
            class="w-20 text-right border-b-2 border-black text-xl font-bold outline-none bg-transparent pb-0.5 placeholder:text-gray-300 placeholder:font-normal"
          />
          <span class="text-sm text-gray-400">kcal</span>
        </div>
      </div>

      <div class="flex items-center justify-between mb-5">
        <div>
          <div class="text-sm font-semibold">Protein</div>
          <div class="text-[10px] text-gray-400">Calculated: {{ calculatedProteinGoal }}g</div>
        </div>
        <div class="flex items-baseline gap-1">
          <input
            type="number"
            inputmode="numeric"
            :value="proteinGoal"
            @change="setProteinGoal"
            class="w-16 text-right border-b-2 border-black text-xl font-bold outline-none bg-transparent pb-0.5"
          />
          <span class="text-sm text-gray-400">g</span>
        </div>
      </div>

      <div class="flex items-center justify-between mb-5">
        <div>
          <div class="text-sm font-semibold">Carbs</div>
          <div class="text-[10px] text-gray-400">Calculated: {{ calculatedCarbsGoal }}g (remaining calories)</div>
        </div>
        <div class="flex items-baseline gap-1">
          <input
            type="number"
            inputmode="numeric"
            :value="carbsGoalOverride ?? ''"
            :placeholder="String(calculatedCarbsGoal)"
            @input="setCarbsGoal"
            class="w-16 text-right border-b-2 border-black text-xl font-bold outline-none bg-transparent pb-0.5 placeholder:text-gray-300 placeholder:font-normal"
          />
          <span class="text-sm text-gray-400">g</span>
        </div>
      </div>

      <div class="flex items-center justify-between mb-5">
        <div>
          <div class="text-sm font-semibold">Fat</div>
          <div class="text-[10px] text-gray-400">Calculated: {{ calculatedFatGoal }}g (30% of calories)</div>
        </div>
        <div class="flex items-baseline gap-1">
          <input
            type="number"
            inputmode="numeric"
            :value="fatGoalOverride ?? ''"
            :placeholder="String(calculatedFatGoal)"
            @input="setFatGoal"
            class="w-16 text-right border-b-2 border-black text-xl font-bold outline-none bg-transparent pb-0.5 placeholder:text-gray-300 placeholder:font-normal"
          />
          <span class="text-sm text-gray-400">g</span>
        </div>
      </div>

      <div class="flex items-center justify-between mb-5">
        <div>
          <div class="text-sm font-semibold">Fiber</div>
          <div class="text-[10px] text-gray-400">WHO: 25g</div>
        </div>
        <div class="flex items-baseline gap-1">
          <input
            type="number"
            inputmode="numeric"
            :value="fiberGoal"
            @change="setFiberGoal"
            class="w-16 text-right border-b-2 border-black text-xl font-bold outline-none bg-transparent pb-0.5"
          />
          <span class="text-sm text-gray-400">g</span>
        </div>
      </div>

      <div class="flex items-center justify-between">
        <div>
          <div class="text-sm font-semibold">Water</div>
          <div class="text-[10px] text-gray-400">Default: {{ calculatedWaterGoal.toLocaleString() }}ml (30ml/kg)</div>
        </div>
        <div class="flex items-baseline gap-1">
          <input
            type="number"
            inputmode="numeric"
            :value="waterGoalOverride ?? ''"
            :placeholder="calculatedWaterGoal.toLocaleString()"
            @input="setWaterGoal"
            class="w-20 text-right border-b-2 border-black text-xl font-bold outline-none bg-transparent pb-0.5 placeholder:text-gray-300 placeholder:font-normal"
          />
          <span class="text-sm text-gray-400">ml</span>
        </div>
      </div>
    </div>

    <!-- Advanced / Supabase sync -->
    <div class="border-t border-gray-100 pt-6">
      <button
        class="flex items-center justify-between w-full text-left mb-4"
        @click="advancedOpen = !advancedOpen"
      >
        <FormLabel class="pointer-events-none">Advanced</FormLabel>
        <span class="text-xs text-gray-400 transition-transform" :class="advancedOpen ? 'rotate-90' : ''">▶</span>
      </button>

      <div v-if="advancedOpen" class="space-y-5">
        <!-- Instructions -->
        <p class="text-xs text-gray-400 leading-relaxed">
          Connect your own Supabase project for cloud backup and multi-device sync.
          Run the SQL files in <code class="bg-gray-100 px-1">supabase/migrations/</code> in order first.
        </p>

        <div>
          <FormLabel class="mb-1">Supabase URL</FormLabel>
          <FormInput
            v-model="supabaseUrl"
            variant="field"
            class="w-full text-sm"
            placeholder="https://xxxx.supabase.co"
          />
        </div>

        <div>
          <FormLabel class="mb-1">Anon Key</FormLabel>
          <input
            :value="supabaseAnonKey"
            type="password"
            autocomplete="off"
            placeholder="eyJ…"
            class="w-full outline-none bg-transparent border-b-2 border-black pb-1 text-xl font-bold placeholder-gray-200"
            @input="supabaseAnonKey = ($event.target as HTMLInputElement).value"
          />
        </div>

        <!-- Status + actions -->
        <div class="space-y-2">
          <span
            class="text-xs font-medium"
            :class="syncStatus === 'error' ? 'text-red-500' : 'text-gray-400'"
          >{{ syncLabel }}</span>
          <div class="flex justify-between gap-2">
            <HoldDeleteButton
              :disabled="!isConfigured || syncStatus === 'syncing'"
              @delete="pushAllToRemote"
            >Push All Data</HoldDeleteButton>
            <HoldDeleteButton
              :disabled="!isConfigured || syncStatus === 'syncing'"
              @delete="pullAllFromRemote"
            >Pull All Data</HoldDeleteButton>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>
