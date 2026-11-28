<script setup lang="ts">
import { reactive, watch, computed, ref } from 'vue'
import { useProfile } from '@/composables/useProfile'
import { useSupabase } from '@/composables/useSupabase'
import { useSupabaseSync } from '@/composables/useSupabaseSync'
import FormLabel from '@/components/ui/FormLabel.vue'
import FormInput from '@/components/ui/FormInput.vue'
import LabeledSlider from '@/components/ui/LabeledSlider.vue'
import HoldDeleteButton from '@/components/ui/HoldDeleteButton.vue'
import { inputClass, sectionLabelClass } from '@/components/ui/classes'
import IcnChevRight from '~icons/lucide/chevron-right'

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
  <div class="min-h-full px-4 pt-12 pb-10 space-y-6">
    <h1 class="px-1 text-xl font-semibold">Profile</h1>

    <section class="px-1">
      <div class="grid grid-cols-3 gap-3 mb-6">
        <div>
          <FormLabel class="mb-2">Weight (kg)</FormLabel>
          <FormInput v-model="form.weight" variant="field" class="w-full" type="number" inputmode="decimal" />
        </div>
        <div>
          <FormLabel class="mb-2">Height (cm)</FormLabel>
          <FormInput v-model="form.height" variant="field" class="w-full" type="number" inputmode="decimal" />
        </div>
        <div>
          <FormLabel class="mb-2">Age</FormLabel>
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
        label="Primary Focus"
        :value-label="goalLabel"
        min-label="Cardio/Lean"
        max-label="Bulking"
      />
    </section>

    <div class="rounded-xl border border-border bg-card px-4 py-3.5 shadow-xs">
      <div :class="[sectionLabelClass, 'mb-1.5']">Daily Energy Expenditure</div>
      <div class="flex items-baseline gap-1 tabular-nums">
        <span class="text-3xl font-semibold tracking-tight">{{ tdee.toLocaleString() }}</span>
        <span class="text-sm text-muted-foreground">kcal</span>
      </div>
    </div>

    <section>
      <h2 :class="[sectionLabelClass, 'px-1 mb-2']">Goals</h2>
      <div class="divide-y divide-border rounded-xl border border-border bg-card shadow-xs">
        <div class="flex items-center justify-between gap-4 px-4 py-3">
          <div class="min-w-0">
            <div class="text-sm font-medium">Calories</div>
            <div class="text-xs text-muted-foreground">TDEE: {{ tdee.toLocaleString() }}kcal</div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <input
              type="number"
              inputmode="numeric"
              :value="calorieGoal ?? ''"
              :placeholder="tdee.toLocaleString()"
              @input="setCalorieGoal"
              :class="[inputClass, 'w-20 text-right font-medium']"
            />
            <span class="w-7 text-xs text-muted-foreground">kcal</span>
          </div>
        </div>

        <div class="flex items-center justify-between gap-4 px-4 py-3">
          <div class="min-w-0">
            <div class="text-sm font-medium">Protein</div>
            <div class="text-xs text-muted-foreground">Calculated: {{ calculatedProteinGoal }}g</div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <input
              type="number"
              inputmode="numeric"
              :value="proteinGoal"
              @change="setProteinGoal"
              :class="[inputClass, 'w-20 text-right font-medium']"
            />
            <span class="w-7 text-xs text-muted-foreground">g</span>
          </div>
        </div>

        <div class="flex items-center justify-between gap-4 px-4 py-3">
          <div class="min-w-0">
            <div class="text-sm font-medium">Carbs</div>
            <div class="text-xs text-muted-foreground">Calculated: {{ calculatedCarbsGoal }}g (remaining calories)</div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <input
              type="number"
              inputmode="numeric"
              :value="carbsGoalOverride ?? ''"
              :placeholder="String(calculatedCarbsGoal)"
              @input="setCarbsGoal"
              :class="[inputClass, 'w-20 text-right font-medium']"
            />
            <span class="w-7 text-xs text-muted-foreground">g</span>
          </div>
        </div>

        <div class="flex items-center justify-between gap-4 px-4 py-3">
          <div class="min-w-0">
            <div class="text-sm font-medium">Fat</div>
            <div class="text-xs text-muted-foreground">Calculated: {{ calculatedFatGoal }}g (30% of calories)</div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <input
              type="number"
              inputmode="numeric"
              :value="fatGoalOverride ?? ''"
              :placeholder="String(calculatedFatGoal)"
              @input="setFatGoal"
              :class="[inputClass, 'w-20 text-right font-medium']"
            />
            <span class="w-7 text-xs text-muted-foreground">g</span>
          </div>
        </div>

        <div class="flex items-center justify-between gap-4 px-4 py-3">
          <div class="min-w-0">
            <div class="text-sm font-medium">Fiber</div>
            <div class="text-xs text-muted-foreground">WHO: 25g</div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <input
              type="number"
              inputmode="numeric"
              :value="fiberGoal"
              @change="setFiberGoal"
              :class="[inputClass, 'w-20 text-right font-medium']"
            />
            <span class="w-7 text-xs text-muted-foreground">g</span>
          </div>
        </div>

        <div class="flex items-center justify-between gap-4 px-4 py-3">
          <div class="min-w-0">
            <div class="text-sm font-medium">Water</div>
            <div class="text-xs text-muted-foreground">Default: {{ calculatedWaterGoal.toLocaleString() }}ml (30ml/kg)</div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <input
              type="number"
              inputmode="numeric"
              :value="waterGoalOverride ?? ''"
              :placeholder="calculatedWaterGoal.toLocaleString()"
              @input="setWaterGoal"
              :class="[inputClass, 'w-20 text-right font-medium']"
            />
            <span class="w-7 text-xs text-muted-foreground">ml</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Advanced / Supabase sync -->
    <section>
      <button
        class="flex h-9 w-full items-center justify-between rounded-md px-1 text-left transition-colors duration-100 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        :class="sectionLabelClass"
        :aria-expanded="advancedOpen"
        @click="advancedOpen = !advancedOpen"
      >
        Advanced
        <IcnChevRight class="size-4 transition-transform duration-150" :class="advancedOpen && 'rotate-90'" />
      </button>

      <div v-if="advancedOpen" class="mt-2 space-y-5 rounded-xl border border-border bg-card p-4 shadow-xs">
        <!-- Instructions -->
        <p class="text-xs text-muted-foreground leading-relaxed">
          Connect your own Supabase project for cloud backup and multi-device sync.
          Run the SQL files in <code class="rounded bg-muted px-1 py-0.5 font-mono text-[0.6875rem] text-foreground">supabase/migrations/</code> in order first.
        </p>

        <div>
          <FormLabel class="mb-2">Supabase URL</FormLabel>
          <FormInput
            v-model="supabaseUrl"
            class="w-full"
            placeholder="https://xxxx.supabase.co"
          />
        </div>

        <div>
          <FormLabel class="mb-2">Anon Key</FormLabel>
          <input
            :value="supabaseAnonKey"
            type="password"
            autocomplete="off"
            placeholder="eyJ…"
            :class="[inputClass, 'w-full']"
            @input="supabaseAnonKey = ($event.target as HTMLInputElement).value"
          />
        </div>

        <!-- Status + actions -->
        <div class="space-y-2">
          <span
            class="text-xs font-medium"
            :class="syncStatus === 'error' ? 'text-destructive' : 'text-muted-foreground'"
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
    </section>
  </div>
</template>
