<script setup lang="ts">
import { useFoodEntries } from '@/composables/useFoodEntries'
import FoodItem from './FoodItem.vue'

const { todaysEntries, deleteEntry, editMode, editingEntryId } = useFoodEntries()
</script>

<template>
  <div>
    <FoodItem
      v-for="[id, entry] in todaysEntries"
      :key="id"
      :entry="entry"
      :entry-id="id"
      @delete-entry="deleteEntry(id)"
      @edit-entry="
        editingEntryId = id
        editMode = true
      "
    />
  </div>
</template>
