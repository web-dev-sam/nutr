<script setup lang="ts">
import { ref, computed } from 'vue'
import { calcEntryNutrients } from '@/utils/nutrition'
import { MEALS, mealForEntry } from '@/utils/meal'
import { useFoodEntries } from '@/composables/useFoodEntries'
import { useDateNavigation } from '@/composables/useDateNavigation'
import { useGroups } from '@/composables/useGroups'
import FoodItem from '@/components/FoodItem.vue'
import FoodForm from '@/components/FoodForm.vue'
import BarcodeScanner from '@/components/BarcodeScanner.vue'
import WaterForm from '@/components/WaterForm.vue'
import GroupItem from '@/components/GroupItem.vue'
import PortionForm from '@/components/PortionForm.vue'
import DateHeader from '@/components/ui/DateHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import OutlineButton from '@/components/ui/OutlineButton.vue'
import IconButton from '@/components/ui/IconButton.vue'
import FormInput from '@/components/ui/FormInput.vue'
import type { FoodEntryDraft, FoodGroup } from '@/types'
import IcnPlus from '~icons/lucide/plus'
import IcnScan from '~icons/lucide/scan-barcode'
import IcnListChecks from '~icons/lucide/list-checks'
import IcnDroplet from '~icons/lucide/droplet'
import IcnX from '~icons/lucide/x'

const {
  todaysEntries,
  totalProtein,
  totalKcal,
  totalFiber,
  totalCarbs,
  totalFat,
  totalWater,
  recentWaters,
  saveWater,
  editingEntry,
  editingId,
  saveEntry,
  deleteEntry,
  getGroupConsumedPct,
} = useFoodEntries()
const { formattedDate, isToday, previousDay, nextDay, goToToday } = useDateNavigation()
const { allGroups, isActive, createGroup, deleteGroup } = useGroups()

const showWaterForm = ref(false)

// Fixed-order meal sections; entries keep time order (todaysEntries is sorted by id).
const mealSections = computed(() =>
  MEALS.map((m) => ({
    ...m,
    items: todaysEntries.value.filter(([id, e]) => mealForEntry(id, e.meal) === m.value),
  })).filter((s) => s.items.length > 0),
)

const showForm = ref(false)

// ── Selection mode (REQ-27) ──────────────────────────────────────────────────
const selectionMode = ref(false)
const selectedIds = ref<string[]>([])
const showGroupNameModal = ref(false)
const groupName = ref('')
const activeId = ref<string | null>(null)

function enterSelectionMode() {
  selectionMode.value = true
  activeId.value = null
  selectedIds.value = []
}
function cancelSelection() {
  selectionMode.value = false
  selectedIds.value = []
}
function setActive(id: string) {
  activeId.value = activeId.value === id ? null : id
}
function toggleSelect(id: string) {
  const idx = selectedIds.value.indexOf(id)
  if (idx >= 0) selectedIds.value.splice(idx, 1)
  else selectedIds.value.push(id)
}

const canCreateGroup = computed(() => selectedIds.value.length >= 2)

function startGroupCreation() {
  groupName.value = ''
  showGroupNameModal.value = true
}
function confirmGroup() {
  const entries = todaysEntries.value
    .filter(([id]) => selectedIds.value.includes(id))
    .map(([, e]) => e)
  createGroup(entries, groupName.value)
  showGroupNameModal.value = false
  cancelSelection()
}

// ── Portion logging ──────────────────────────────────────────────────────────
const portionGroup = ref<FoodGroup | null>(null)

// ── Form helpers ─────────────────────────────────────────────────────────────
function openAdd() {
  editingId.value = null
  scannedBarcode.value = null
  showForm.value = true
}

// Quick scan: open the camera directly, then the add form pre-filled from the barcode lookup.
const showQuickScanner = ref(false)
const scannedBarcode = ref<string | null>(null)
function onQuickScan(barcode: string) {
  showQuickScanner.value = false
  openAdd()
  scannedBarcode.value = barcode
}
function openEdit(id: string) {
  editingId.value = id
  showForm.value = true
}
function onSave(data: FoodEntryDraft) {
  saveEntry(data)
  showForm.value = false
  editingId.value = null
  scannedBarcode.value = null
}
function onClose() {
  showForm.value = false
  editingId.value = null
  scannedBarcode.value = null
}

const r = (n: number) => Math.round(n)

// In selection mode with a selection, summarize the selected entries; otherwise the whole day.
const summaryEntries = computed(() =>
  selectionMode.value && selectedIds.value.length > 0
    ? todaysEntries.value.filter(([id]) => selectedIds.value.includes(id)).map(([, e]) => e)
    : null,
)
const sumNutrient = (key: 'protein' | 'kcal' | 'fiber' | 'carbs' | 'fat') =>
  summaryEntries.value?.reduce((s, e) => s + (calcEntryNutrients(e)[key] ?? 0), 0)

const summaryProtein = computed(() => sumNutrient('protein') ?? totalProtein.value)
const summaryKcal = computed(() => sumNutrient('kcal') ?? totalKcal.value)
const summaryFiber = computed(() => sumNutrient('fiber') ?? totalFiber.value)
const summaryCarbs = computed(() => sumNutrient('carbs') ?? totalCarbs.value)
const summaryFat = computed(() => sumNutrient('fat') ?? totalFat.value)
</script>

<template>
  <div class="h-full flex flex-col">
    <!-- Scrollable content -->
    <div class="flex-1 overflow-y-auto overscroll-none">
      <!-- Header -->
      <DateHeader
        class="px-5"
        :formatted-date="formattedDate"
        :is-today="isToday"
        @prev="previousDay"
        @next="nextDay"
        @today="goToToday"
      />

      <!-- Summary -->
      <div class="px-5 py-3">
        <div class="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-2">Summary</div>
        <div class="flex items-baseline gap-x-4 gap-y-1 flex-wrap">
          <div class="flex items-baseline gap-1">
            <span class="text-3xl font-black">{{ r(summaryKcal) }}</span>
            <span class="text-[10px] font-semibold uppercase tracking-widest text-gray-400">kcal</span>
          </div>
          <div class="flex items-baseline gap-1">
            <span class="text-xl font-black">{{ r(summaryProtein) }}g</span>
            <span class="text-[10px] font-semibold uppercase tracking-widest text-gray-400">pro</span>
          </div>
          <div class="flex items-baseline gap-1">
            <span class="text-xl font-black">{{ r(summaryCarbs) }}g</span>
            <span class="text-[10px] font-semibold uppercase tracking-widest text-gray-400">carb</span>
          </div>
          <div class="flex items-baseline gap-1">
            <span class="text-xl font-black">{{ r(summaryFat) }}g</span>
            <span class="text-[10px] font-semibold uppercase tracking-widest text-gray-400">fat</span>
          </div>
          <div class="flex items-baseline gap-1">
            <span class="text-xl font-black">{{ r(summaryFiber) }}g</span>
            <span class="text-[10px] font-semibold uppercase tracking-widest text-gray-400">fib</span>
          </div>
          <div class="flex items-baseline gap-1">
            <span class="text-xl font-black">{{ r(totalWater) }}</span>
            <span class="text-[10px] font-semibold uppercase tracking-widest text-gray-400">ml</span>
          </div>
        </div>
      </div>

      <!-- Selection toolbar -->
      <div v-if="selectionMode" class="flex items-center px-5 py-3 bg-gray-100 border-b border-gray-200">
        <span class="text-sm text-gray-500">{{ selectedIds.length }} selected</span>
        <div class="flex gap-2 ml-auto">
          <AppButton v-if="canCreateGroup" size="sm" @click="startGroupCreation">
            Create Group
          </AppButton>
          <OutlineButton size="md" @click="cancelSelection">
            Cancel
          </OutlineButton>
        </div>
      </div>

      <!-- Food items -->
      <div class="mt-1 border-t border-gray-100">
        <template v-for="section in mealSections" :key="section.value">
          <div class="px-5 pt-4 pb-1 text-[10px] font-semibold uppercase tracking-widest text-gray-400">
            {{ section.label }}
          </div>
          <FoodItem
            v-for="[id, entry] in section.items"
            :key="id"
            :entry="entry"
            :selection-mode="selectionMode"
            :selected="selectedIds.includes(id)"
            :active="activeId === id"
            @edit="openEdit(id)"
            @delete="deleteEntry(id)"
            @toggle-select="toggleSelect(id)"
            @activate="setActive(id)"
          />
        </template>
        <div v-if="mealSections.length === 0" class="px-5 py-10 text-center text-sm text-gray-400">
          No entries yet.
        </div>
      </div>

      <!-- Groups section (REQ-27–31) -->
      <div v-if="allGroups.length > 0" class="mt-8 border-t border-gray-100 pb-6">
        <div class="px-5 pt-4 pb-2 text-[10px] font-semibold uppercase tracking-widest text-gray-400">
          Groups
        </div>
        <GroupItem
          v-for="[id, group] in allGroups"
          :key="id"
          :group="group"
          :is-active="isActive(group)"
          @log-portion="portionGroup = group"
          @delete="deleteGroup(id)"
        />
      </div>
    </div>

    <!-- Action bar (pinned, same pattern as nav) -->
    <div class="shrink-0 border-t border-gray-100 px-5 py-3 flex gap-3">
      <OutlineButton size="lg" class="flex-1" @click="showQuickScanner = true">
        <IcnScan class="w-4 h-4" />
        <!-- Trim the label box to cap height so flex centering aligns the caps with the icon -->
        <span class="[text-box:trim-both_cap_alphabetic]">Scan</span>
      </OutlineButton>
      <OutlineButton
        size="lg"
        class="px-4"
        aria-label="Add entry"
        @click="openAdd"
      >
        <IcnPlus class="w-4 h-4" />
      </OutlineButton>
      <OutlineButton
        size="lg"
        class="px-4"
        @click="showWaterForm = true"
      >
        <IcnDroplet class="w-4 h-4" />
      </OutlineButton>
      <OutlineButton
        v-if="!selectionMode && todaysEntries.length >= 2"
        size="lg"
        class="px-4"
        aria-label="Select entries"
        @click="enterSelectionMode"
      >
        <IcnListChecks class="w-4 h-4" />
      </OutlineButton>
    </div>
  </div>

  <!-- Group name modal -->
  <Teleport to="body">
    <div
      v-if="showGroupNameModal"
      class="fixed inset-0 z-50 flex items-center justify-center"
      style="background: rgba(0,0,0,0.5)"
      @click.self="showGroupNameModal = false"
    >
      <div class="bg-white w-72 px-6 py-6">
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-black text-lg">Name this group</h3>
          <IconButton @click="showGroupNameModal = false">
            <IcnX class="w-5 h-5" />
          </IconButton>
        </div>
        <FormInput
          v-model="groupName"
          class="w-full mb-6"
          placeholder="e.g. Breakfast prep"
          autofocus
          @keyup.enter="confirmGroup"
        />
        <AppButton size="md" :disabled="!groupName.trim()" @click="confirmGroup">
          Create Group
        </AppButton>
      </div>
    </div>
  </Teleport>

  <FoodForm
    v-if="showForm"
    :editing-entry="editingEntry"
    :initial-barcode="scannedBarcode"
    @save="onSave"
    @close="onClose"
  />

  <PortionForm
    v-if="portionGroup"
    :group="portionGroup"
    :consumed-pct="getGroupConsumedPct(portionGroup.id)"
    @logged="portionGroup = null"
    @close="portionGroup = null"
  />

  <BarcodeScanner v-if="showQuickScanner" @scan="onQuickScan" @close="showQuickScanner = false" />

  <WaterForm
    v-if="showWaterForm"
    :recents="recentWaters"
    @save="(amt, name) => { saveWater(amt, name); showWaterForm = false }"
    @close="showWaterForm = false"
  />
</template>
