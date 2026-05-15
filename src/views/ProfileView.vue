<script setup lang="ts">
import { reactive, watch, computed } from 'vue'
import { useProfile } from '@/composables/useProfile'

const {
  profile,
  saveProfile,
  proteinGoal,
  proteinGoalOverride,
  fiberGoal,
  calculatedProteinGoal,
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
</script>

<template>
  <div class="min-h-full px-5 pt-12 pb-10">
    <h1 class="text-2xl font-black mb-6">Profile</h1>

    <div class="grid grid-cols-3 gap-4 mb-8">
      <div>
        <label class="field-label">Weight (kg)</label>
        <input
          v-model="form.weight"
                    type="number"
          inputmode="decimal"
          class="field-input"
        />
      </div>
      <div>
        <label class="field-label">Height (cm)</label>
        <input
          v-model="form.height"
                    type="number"
          inputmode="decimal"
          class="field-input"
        />
      </div>
      <div>
        <label class="field-label">Age</label>
        <input
          v-model="form.age"
                    type="number"
          inputmode="numeric"
          class="field-input"
        />
      </div>
    </div>

    <div class="mb-6">
      <div class="flex justify-between mb-2">
        <span class="field-label">Gender</span>
        <span class="text-sm font-semibold">{{ genderLabel }}</span>
      </div>
      <input
        type="range"
        v-model.number="form.gender"
                min="0"
        max="1"
        step="0.01"
      />
      <div class="flex justify-between mt-1.5">
        <span class="text-[10px] text-gray-400">Female</span>
        <span class="text-[10px] text-gray-400">Male</span>
      </div>
    </div>

    <div class="mb-6">
      <div class="flex justify-between mb-2">
        <span class="field-label">Activity Level</span>
        <span class="text-sm font-semibold">{{ activityLabel }}</span>
      </div>
      <input
        type="range"
        v-model.number="form.activity"
                min="0"
        max="1"
        step="0.01"
      />
      <div class="flex justify-between mt-1.5">
        <span class="text-[10px] text-gray-400">Sedentary</span>
        <span class="text-[10px] text-gray-400">Very Active</span>
      </div>
    </div>

    <div class="mb-8">
      <div class="flex justify-between mb-2">
        <span class="field-label">Primary Focus</span>
        <span class="text-sm font-semibold">{{ goalLabel }}</span>
      </div>
      <input
        type="range"
        v-model.number="form.goal"
                min="0"
        max="1"
        step="0.01"
      />
      <div class="flex justify-between mt-1.5">
        <span class="text-[10px] text-gray-400">Cardio/Lean</span>
        <span class="text-[10px] text-gray-400">Bulking</span>
      </div>
    </div>

    <div class="bg-gray-50 p-4 mb-8">
      <div class="field-label mb-1">Daily Energy Expenditure</div>
      <div class="flex items-baseline gap-1">
        <span class="text-3xl font-black">{{ tdee.toLocaleString() }}</span>
        <span class="text-base font-bold text-gray-400">kcal</span>
      </div>
    </div>

    <div class="border-t border-gray-100 pt-6">
      <div class="field-label mb-4">Goals</div>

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

      <div class="flex items-center justify-between">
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
    </div>
  </div>
</template>

<style scoped>
.field-label {
  display: block;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #9ca3af;
}
.field-input {
  width: 100%;
  border-bottom: 2px solid #000;
  padding-bottom: 4px;
  font-size: 20px;
  font-weight: 700;
  outline: none;
  background: transparent;
}
</style>
