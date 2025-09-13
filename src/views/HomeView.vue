<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { supabase } from '@/lib/supabase'

const message = ref('Welcome to your Vue + Supabase app!')
const connected = ref(false)

// Test Supabase connection
onMounted(async () => {
  try {
    await supabase.from('_health').select('*')
    connected.value = true
  } catch (error) {
    connected.value = false
    console.log('Supabase connection test:', error)
  }
})
</script>

<template>
  <div class="home">
    <h1>{{ message }}</h1>
    
    <div class="status">
      <p v-if="connected" class="success">✅ Supabase connected</p>
      <p v-else class="warning">⚠️ Configure Supabase keys in .env</p>
    </div>

    <div class="quick-start">
      <h2>Quick Start:</h2>
      <ol>
        <li>Get your Supabase URL and anon key</li>
        <li>Update the .env file with your keys</li>
        <li>Start building your app!</li>
      </ol>
    </div>
  </div>
</template>

<style scoped>
.home {
  text-align: center;
}

.status {
  margin: 2rem 0;
}

.success {
  color: green;
  font-weight: bold;
}

.warning {
  color: orange;
  font-weight: bold;
}

.quick-start {
  margin: 2rem 0;
  text-align: left;
  max-width: 400px;
  margin: 2rem auto;
}

.quick-start ol {
  text-align: left;
}
</style>
