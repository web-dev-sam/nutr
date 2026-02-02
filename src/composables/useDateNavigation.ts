import { ref, computed } from 'vue'

const currentDate = ref(new Date())

export function useDateNavigation() {
  const currentDateString = computed<string>(() => {
    return currentDate.value.toISOString().split('T')[0]!
  })

  const formattedDate = computed<string>(() => {
    const today = new Date()
    const selected = currentDate.value

    if (selected.toDateString() === today.toDateString()) {
      return 'Today'
    }

    const yesterday = new Date(today)
    yesterday.setDate(today.getDate() - 1)
    if (selected.toDateString() === yesterday.toDateString()) {
      return 'Yesterday'
    }

    const tomorrow = new Date(today)
    tomorrow.setDate(today.getDate() + 1)
    if (selected.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow'
    }

    return selected.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    })
  })

  function previousDay() {
    const newDate = new Date(currentDate.value)
    newDate.setDate(newDate.getDate() - 1)
    currentDate.value = newDate
  }

  function nextDay() {
    const newDate = new Date(currentDate.value)
    newDate.setDate(newDate.getDate() + 1)
    currentDate.value = newDate
  }

  function goToToday() {
    currentDate.value = new Date()
  }

  return {
    currentDateString,
    formattedDate,
    previousDay,
    nextDay,
    goToToday,
  }
}
