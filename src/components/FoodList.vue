<script setup lang="ts">
import { useFoodEntries } from '@/composables/useFoodEntries'
import FoodItem from './FoodItem.vue'

const { todaysEntries, deleteEntry, editMode, editingEntryId, ungroupEntry } = useFoodEntries()

function editEntry(id: string) {
  editingEntryId.value = id
  editMode.value = 'edit'
}
</script>

<template>
  <div class="mt-1">
    <FoodItem
      v-for="[id, entry] in todaysEntries"
      :key="id"
      :entry="entry"
      :entry-id="id"
      @delete-entry="deleteEntry(id)"
      @edit-entry="editEntry(id)"
      @ungroup-entry="ungroupEntry(id)"
    />
    <div v-if="todaysEntries.length === 0" class="py-12 text-center text-white/50 text-sm">
      No food logged today. Double-tap to go back.
    </div>
  </div>
</template>
