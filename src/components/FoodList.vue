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
  <div class="mt-2">
    <FoodItem
      v-for="[id, entry] in todaysEntries"
      :key="id"
      :entry="entry"
      :entry-id="id"
      @delete-entry="deleteEntry(id)"
      @edit-entry="editEntry(id)"
      @ungroup-entry="ungroupEntry(id)"
    />
  </div>
</template>
