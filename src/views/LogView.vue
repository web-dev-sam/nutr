<script setup lang="ts">
import { ref, computed } from 'vue'
import { useFoodEntries } from '@/composables/useFoodEntries'
import { useDateNavigation } from '@/composables/useDateNavigation'
import { useGroups } from '@/composables/useGroups'
import FoodItem from '@/components/FoodItem.vue'
import FoodForm from '@/components/FoodForm.vue'
import GroupItem from '@/components/GroupItem.vue'
import PortionForm from '@/components/PortionForm.vue'
import type { FoodGroup } from '@/types'
import IcnCalendar from '~icons/lucide/calendar'
import IcnChevLeft from '~icons/lucide/chevron-left'
import IcnChevRight from '~icons/lucide/chevron-right'
import IcnPlus from '~icons/lucide/plus'
import IcnX from '~icons/lucide/x'

const {
  todaysEntries,
  totalProtein,
  totalKcal,
  totalFiber,
  editingEntry,
  editingId,
  saveEntry,
  deleteEntry,
  getGroupConsumedPct,
  getContainerRemainingWeight,
} = useFoodEntries()
const { formattedDate, isToday, previousDay, nextDay, goToToday } = useDateNavigation()
const { allGroups, isActive, createGroup, deleteGroup } = useGroups()

const showForm = ref(false)
const containerPrefill = ref<{
  name: string
  proteinPer100g: number
  kcalPer100g?: number
  fiberPer100g?: number
  startWeight: number
} | null>(null)

// ── Selection mode (REQ-27) ──────────────────────────────────────────────────
const selectionMode = ref(false)
const selectedIds = ref<string[]>([])
const showGroupNameModal = ref(false)
const groupName = ref('')

function enterSelectionMode() {
  selectionMode.value = true
  selectedIds.value = []
}
function cancelSelection() {
  selectionMode.value = false
  selectedIds.value = []
}
function toggleSelect(id: string) {
  const idx = selectedIds.value.indexOf(id)
  if (idx >= 0) selectedIds.value.splice(idx, 1)
  else selectedIds.value.push(id)
}

// Only closed, non-portion entries are selectable (REQ-27)
const canCreateGroup = computed(
  () =>
    selectedIds.value.length >= 2 &&
    todaysEntries.value
      .filter(([id]) => selectedIds.value.includes(id))
      .every(([, e]) => !(e.containerStart != null && e.containerEnd == null)),
)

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
  containerPrefill.value = null
  showForm.value = true
}
function openEdit(id: string) {
  editingId.value = id
  containerPrefill.value = null
  showForm.value = true
}
function openAddNext(id: string) {
  const entry = todaysEntries.value.find(([eid]) => eid === id)?.[1]
  if (!entry?.containerEnd) return
  editingId.value = null
  containerPrefill.value = {
    name: entry.name,
    proteinPer100g: entry.proteinPer100g,
    kcalPer100g: entry.kcalPer100g,
    fiberPer100g: entry.fiberPer100g,
    startWeight: getContainerRemainingWeight(entry.name) ?? entry.containerEnd,
  }
  showForm.value = true
}
function onSave(data: {
  id?: string
  name: string
  amountStr: string
  proteinPer100g: number
  kcalPer100g?: number
  fiberPer100g?: number
  isContainerMode?: boolean
  startAutoFilled?: boolean
  containerEndStr?: string
}) {
  saveEntry(data)
  showForm.value = false
  editingId.value = null
}
function onClose() {
  showForm.value = false
  editingId.value = null
  containerPrefill.value = null
}

const r = (n: number) => Math.round(n)
</script>

<template>
  <div class="min-h-full pb-6">
    <!-- Header -->
    <div class="flex items-center justify-between px-5 pt-12 pb-4">
      <div class="flex items-center gap-2">
        <IcnCalendar class="w-4 h-4 text-gray-400" />
        <h1
          class="text-xl font-black cursor-pointer"
          :class="!isToday && 'text-gray-600'"
          @click="goToToday"
        >
          {{ formattedDate }}
        </h1>
      </div>
      <div class="flex items-center">
        <button class="p-2 text-gray-400 active:text-black" @click="previousDay">
          <IcnChevLeft class="w-5 h-5" />
        </button>
        <button class="p-2 text-gray-400 active:text-black" @click="nextDay">
          <IcnChevRight class="w-5 h-5" />
        </button>
      </div>
    </div>

    <!-- Summary -->
    <div class="px-5 py-3 border-b border-gray-100">
      <div class="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-2">Summary</div>
      <div class="flex items-baseline gap-5">
        <div class="flex items-baseline gap-1">
          <span class="text-3xl font-black">{{ r(totalKcal) }}</span>
          <span class="text-[10px] font-semibold uppercase tracking-widest text-gray-400">kcal</span>
        </div>
        <div class="flex items-baseline gap-1">
          <span class="text-2xl font-black">{{ r(totalProtein) }}g</span>
          <span class="text-[10px] font-semibold uppercase tracking-widest text-gray-400">pro</span>
        </div>
        <div class="flex items-baseline gap-1">
          <span class="text-2xl font-black">{{ r(totalFiber) }}g</span>
          <span class="text-[10px] font-semibold uppercase tracking-widest text-gray-400">fib</span>
        </div>
      </div>
    </div>

    <!-- Selection toolbar -->
    <div v-if="selectionMode" class="flex items-center px-5 py-3 bg-gray-50 border-b border-gray-200">
      <span class="text-sm text-gray-500">{{ selectedIds.length }} selected</span>
      <div class="flex gap-2 ml-auto">
        <button
          v-if="canCreateGroup"
          class="bg-black text-white text-xs font-bold uppercase tracking-widest px-3 py-2 active:opacity-80"
          @click="startGroupCreation"
        >
          Create Group
        </button>
        <button
          class="border border-gray-300 text-xs font-bold uppercase tracking-widest px-3 py-2 active:bg-gray-100"
          @click="cancelSelection"
        >
          Cancel
        </button>
      </div>
    </div>

    <!-- Food items -->
    <div class="mt-1">
      <FoodItem
        v-for="[id, entry] in todaysEntries"
        :key="id"
        :entry="entry"
        :selection-mode="selectionMode"
        :selected="selectedIds.includes(id)"
        :container-empty="entry.containerStart != null && entry.containerEnd != null && getContainerRemainingWeight(entry.name) === 0"
        @edit="openEdit(id)"
        @add-next="openAddNext(id)"
        @delete="deleteEntry(id)"
        @toggle-select="toggleSelect(id)"
      />
      <div v-if="todaysEntries.length === 0" class="px-5 py-10 text-center text-sm text-gray-400">
        No entries yet.
      </div>
    </div>

    <!-- Actions -->
    <div class="px-5 mt-4 flex gap-3">
      <button
        class="flex-1 border-2 border-black py-4 flex items-center justify-center gap-2 font-bold uppercase tracking-widest text-xs active:bg-black active:text-white transition-colors"
        @click="openAdd"
      >
        <IcnPlus class="w-4 h-4" />
        Add Entry
      </button>
      <button
        v-if="!selectionMode && todaysEntries.length >= 2"
        class="border-2 border-gray-300 text-gray-500 py-4 px-4 text-xs font-bold uppercase tracking-widest active:bg-gray-100 transition-colors"
        @click="enterSelectionMode"
      >
        Select
      </button>
    </div>

    <!-- Groups section (REQ-27–31) -->
    <div v-if="allGroups.length > 0" class="mt-8 border-t border-gray-100">
      <div class="px-5 pt-4 pb-2 text-[10px] font-semibold uppercase tracking-widest text-gray-400">
        Groups
      </div>
      <GroupItem
        v-for="[id, group] in allGroups"
        :key="id"
        :group="group"
        :is-active="isActive(group)"
        :consumed-pct="getGroupConsumedPct(group.id)"
        @log-portion="portionGroup = group"
        @delete="deleteGroup(id)"
      />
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
          <button class="text-gray-400 active:text-black" @click="showGroupNameModal = false">
            <IcnX class="w-5 h-5" />
          </button>
        </div>
        <input
          v-model="groupName"
          type="text"
          placeholder="e.g. Breakfast prep"
          autofocus
          class="w-full border-b-2 border-gray-200 focus:border-black pb-1.5 text-lg outline-none bg-transparent mb-6"
          @keyup.enter="confirmGroup"
        />
        <button
          class="w-full bg-black text-white font-bold uppercase tracking-widest py-3 text-sm active:opacity-80 disabled:opacity-30"
          :disabled="!groupName.trim()"
          @click="confirmGroup"
        >
          Create Group
        </button>
      </div>
    </div>
  </Teleport>

  <FoodForm
    v-if="showForm"
    :editing-entry="editingEntry"
    :new-container-from="containerPrefill"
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
</template>
