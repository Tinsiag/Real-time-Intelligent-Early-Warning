<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useAppStore } from '@/store/app'

const appStore = useAppStore()

let alertTimer: ReturnType<typeof setInterval>

onMounted(() => {
  appStore.initMockData()
  
  // start random alerts globally
  alertTimer = setInterval(() => {
    appStore.addRandomAlert()
  }, 10000) // For demo, generate alert every 10s
})

onUnmounted(() => {
  clearInterval(alertTimer)
})
</script>

<template>
  <router-view />
</template>

<style scoped>
</style>