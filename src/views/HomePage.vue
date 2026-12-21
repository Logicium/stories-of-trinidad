<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useLocationsStore } from '@/stores/locations'
import { useGeolocation } from '@/composables/useGeolocation'
import { toggleListen, primeListen, listen } from '@/composables/useListen'
import { orderByNearest, haversineKm, formatDistance } from '@/utils/geo'
import HomeOpening from '@/components/home/HomeOpening.vue'
import HomeWalk from '@/components/home/HomeWalk.vue'
import HomeNearby from '@/components/home/HomeNearby.vue'
import HomeIndex from '@/components/home/HomeIndex.vue'
import HomeFooter from '@/components/home/HomeFooter.vue'

const LOOP = 5 // nearest stops drawn as the walking loop on the map

const store = useLocationsStore()
const { coords, status, request } = useGeolocation()

// The walk runs in tour order until we know where the visitor stands, then nearest first.
const stops = computed(() => (coords.value ? orderByNearest(coords.value, store.locations) : store.locations))
const first = computed(() => stops.value[0])
const distance = computed(() => (coords.value && first.value ? formatDistance(haversineKm(coords.value, first.value.coordinates)) : null))

const walk = ref<InstanceType<typeof HomeWalk> | null>(null)
const play = (sound: boolean) => {
  if (!first.value) return
  if (sound && listen.stop?.id !== first.value.id) toggleListen(first.value)
  walk.value?.bring(first.value.id)
}
// Start asks where the visitor stands, then plays the nearest stop; a refusal starts at stop one.
const start = (sound: boolean) => {
  document.getElementById('walk')?.scrollIntoView({ behavior: 'smooth' })
  if (coords.value || !('geolocation' in navigator)) return play(sound)
  if (sound && first.value) primeListen(first.value)
  request()
  const stop = watch(status, (s) => {
    if (s === 'prompting') return
    stop()
    nextTick(() => play(sound))
  })
}

// Someone who already shared their location is placed without being asked again.
onMounted(async () => {
  const state = await navigator.permissions?.query({ name: 'geolocation' }).catch(() => null)
  if (state?.state === 'granted') request()
})
</script>

<template>
  <div class="home">
    <HomeOpening :first="first" :status="status" :distance="distance" @start="start" />
    <HomeWalk ref="walk" :stops="stops" />
    <HomeNearby :stops="stops" :loop="stops.slice(0, LOOP)" :coords="coords" :distance="distance" @locate="request" />
    <main><HomeIndex :stops="store.locations" /></main>
    <HomeFooter />
  </div>
</template>

<style scoped>
.home { min-height: 100vh; background: var(--paper); }
</style>
