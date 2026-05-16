<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useProfile } from '@/composables/useProfile'
import { useSupabaseSync } from '@/composables/useSupabaseSync'
import OnboardingView from '@/views/OnboardingView.vue'
import LogView from '@/views/LogView.vue'
import DashboardView from '@/views/DashboardView.vue'
import ProfileView from '@/views/ProfileView.vue'
import IcnLog from '~icons/lucide/square-plus'
import IcnProgress from '~icons/lucide/chart-bar'
import IcnProfile from '~icons/lucide/user'

const { hasProfile } = useProfile()
type Tab = 'log' | 'progress' | 'profile'
const activeTab = ref<Tab>('log')

const { startWatching, pullFromRemote } = useSupabaseSync()
onMounted(() => {
  startWatching()
  pullFromRemote()
})
</script>

<template>
  <div class="h-dvh flex flex-col bg-white select-none overflow-hidden">
    <OnboardingView v-if="!hasProfile" />
    <template v-else>
      <div class="flex-1 overflow-hidden relative">
        <div
          v-show="activeTab === 'log'"
          class="absolute inset-0 flex flex-col overflow-hidden"
        >
          <LogView />
        </div>
        <div
          v-show="activeTab === 'progress'"
          class="absolute inset-0 overflow-y-auto overscroll-none"
        >
          <DashboardView />
        </div>
        <div
          v-show="activeTab === 'profile'"
          class="absolute inset-0 overflow-y-auto overscroll-none"
        >
          <ProfileView />
        </div>
      </div>

      <nav
        class="flex border-t border-gray-200 bg-white shrink-0"
        style="padding-bottom: env(safe-area-inset-bottom)"
      >
        <button
          class="flex-1 flex flex-col items-center justify-center py-3 gap-1 transition-colors"
          :class="activeTab === 'log' ? 'text-black' : 'text-gray-400'"
          @click="activeTab = 'log'"
        >
          <IcnLog class="w-5 h-5" />
          <span class="text-[10px] font-semibold uppercase tracking-widest">Log</span>
        </button>
        <button
          class="flex-1 flex flex-col items-center justify-center py-3 gap-1 transition-colors"
          :class="activeTab === 'progress' ? 'text-black' : 'text-gray-400'"
          @click="activeTab = 'progress'"
        >
          <IcnProgress class="w-5 h-5" />
          <span class="text-[10px] font-semibold uppercase tracking-widest">Progress</span>
        </button>
        <button
          class="flex-1 flex flex-col items-center justify-center py-3 gap-1 transition-colors"
          :class="activeTab === 'profile' ? 'text-black' : 'text-gray-400'"
          @click="activeTab = 'profile'"
        >
          <IcnProfile class="w-5 h-5" />
          <span class="text-[10px] font-semibold uppercase tracking-widest">Profile</span>
        </button>
      </nav>
    </template>
  </div>
</template>
