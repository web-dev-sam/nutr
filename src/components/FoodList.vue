<script setup lang="ts">
import { useFoodEntries } from '@/composables/useFoodEntries';
import FoodItem from './FoodItem.vue'
import { ref } from 'vue';

const { todaysEntries, deleteEntry, editMode, editingEntry } = useFoodEntries()
</script>

<template>
  <div>
    <FoodItem
      v-for="entry in todaysEntries"
      :key="entry.id"
      :entry="entry"
      @delete-entry="deleteEntry"
      @edit-entry="editingEntry = entry; editMode = true"
    />
  </div>
</template>
