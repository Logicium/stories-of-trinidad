<script setup lang="ts">
import { content } from '@/data/site'
import type { Location } from '@/stores/locations'
import type { LatLng } from '@/utils/geo'
import { stopRoute } from '@/utils/stops'
import HomeTourMap from '@/components/HomeTourMap.vue'
import { LocateFixed } from 'lucide-vue-next'

defineProps<{ stops: Location[]; loop: Location[]; coords: LatLng | null; distance: string | null }>()
defineEmits<{ locate: [] }>()
</script>

<template>
  <section class="nearby" aria-labelledby="nearby-title">
    <div class="container nearby-head" v-reveal>
      <h2 id="nearby-title" class="nearby-title">
        <template v-if="coords && loop[0]">{{ loop[0].name }} is {{ distance }} from where you stand.</template>
        <template v-else>{{ content.nearby.title }}</template>
      </h2>
      <button v-if="!coords" class="btn btn--solid" @click="$emit('locate')">
        <LocateFixed :size="16" :stroke-width="1.7" /> {{ content.nearby.locate }}
      </button>
    </div>

    <div class="nearby-map">
      <HomeTourMap :stops="stops" :user-location="coords" :highlight="loop.length" bleed />
      <div class="container nearby-key-wrap">
        <ol class="nearby-key">
          <li v-for="(stop, i) in loop" :key="stop.id">
            <RouterLink class="key-badge" :to="stopRoute(stop.id)">
              <span class="key-num">{{ i + 1 }}</span>
              <span class="key-name">{{ stop.name }}</span>
            </RouterLink>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style scoped>
.nearby-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--sp-4);
  padding-top: var(--sp-7);
  padding-bottom: var(--sp-5);
}
.nearby-title { font-size: var(--fs-h1); font-weight: 600; letter-spacing: -0.02em; max-width: 22ch; }

.nearby-map { position: relative; height: 68svh; min-height: 420px; border-block: 1px solid var(--line); }
.nearby-key-wrap { position: absolute; left: 0; right: 0; bottom: clamp(1.25rem, 4vw, 3rem); z-index: 2; pointer-events: none; }
.nearby-key { list-style: none; display: flex; flex-direction: column; align-items: flex-end; gap: 0.5rem; }
.key-badge {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.38rem 1rem 0.38rem 0.38rem;
  background: color-mix(in srgb, var(--surface) 88%, transparent);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid var(--line);
  border-radius: 100px;
  box-shadow: var(--shadow-sm);
  transition: transform var(--t-fast), border-color var(--t-fast);
}
.key-badge:hover { transform: translateX(-3px); border-color: var(--line-2); }
.key-num {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--ink);
  color: var(--paper);
  font-size: 0.74rem;
  font-weight: 600;
}
.key-name { font-size: var(--fs-sm); font-weight: 500; color: var(--ink); white-space: nowrap; }
.key-badge:hover .key-name { color: var(--rust); }

@media (max-width: 560px) {
  .nearby-map { height: 60svh; min-height: 340px; }
}
</style>
