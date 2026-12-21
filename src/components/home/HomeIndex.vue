<script setup lang="ts">
import { ref } from 'vue'
import { content } from '@/data/site'
import type { Location } from '@/stores/locations'
import { DISTRICTS, stopDistrict, stopYear, stopLength, stopRoute, type District } from '@/utils/stops'
import { ArrowUpRight } from 'lucide-vue-next'

defineProps<{ stops: Location[] }>()

const street = ref<District | null>(null)

// On a pointer device, the photograph of the row under the cursor travels with it.
const peek = ref<Location | null>(null)
const at = ref({ x: 0, y: 0 })
const onMove = (e: PointerEvent) => {
  if (e.pointerType === 'mouse') at.value = { x: e.clientX, y: e.clientY }
}
</script>

<template>
  <section id="stops" class="index" aria-labelledby="index-title">
    <div class="container">
      <div class="index-head" v-reveal>
        <h2 id="index-title" class="index-title">{{ content.index.title }}</h2>
        <div class="index-filter" role="group" aria-label="Filter by street">
          <button :class="{ on: !street }" :aria-pressed="!street" @click="street = null">{{ content.index.all }}</button>
          <button v-for="d in DISTRICTS" :key="d" :class="{ on: street === d }" :aria-pressed="street === d" @click="street = d">{{ d }}</button>
        </div>
      </div>

      <ol class="index-list" @pointermove="onMove" @pointerleave="peek = null">
        <li v-for="stop in stops" v-show="!street || stopDistrict(stop) === street" :key="stop.id">
          <RouterLink class="row" :to="stopRoute(stop.id)" @pointerenter="peek = stop" @focus="peek = null">
            <span class="row-year">{{ stopYear(stop) }}</span>
            <span class="row-name">{{ stop.name }}</span>
            <span class="row-addr">{{ stop.description }}</span>
            <span class="row-len">{{ stopLength(stop) }}</span>
            <ArrowUpRight class="row-go" :size="18" :stroke-width="1.6" />
          </RouterLink>
        </li>
      </ol>
    </div>

    <div v-if="peek" class="peek print" :style="{ transform: `translate(${at.x + 24}px, ${at.y - 90}px)` }" aria-hidden="true">
      <img :src="peek.images[0]?.url" alt="" width="750" height="500" />
    </div>
  </section>
</template>

<style scoped>
.index { padding-top: var(--sp-8); padding-bottom: var(--sp-8); scroll-margin-top: 2rem; }
.index-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--sp-4);
  margin-bottom: var(--sp-5);
}
.index-title { font-size: var(--fs-h1); font-weight: 600; letter-spacing: -0.02em; }
.index-filter { display: flex; flex-wrap: wrap; gap: 0.4rem; }
.index-filter button {
  padding: 0.5em 1.1em;
  border: 1px solid var(--line-2);
  border-radius: 100px;
  font-size: var(--fs-sm);
  color: var(--ink-2);
  transition: background var(--t-fast), color var(--t-fast), border-color var(--t-fast);
}
.index-filter button:hover { border-color: var(--ink); color: var(--ink); }
.index-filter button.on { background: var(--ink); border-color: var(--ink); color: var(--paper); }

.index-list { list-style: none; border-top: 1px solid var(--ink); }
.row {
  display: grid;
  grid-template-columns: 5.5rem minmax(0, 5fr) minmax(0, 4fr) 4.5rem 1.25rem;
  align-items: baseline;
  gap: var(--sp-4);
  padding: 1.05rem 0;
  border-bottom: 1px solid var(--line);
  transition: color var(--t-fast), padding var(--t-fast);
}
.row-year { font-family: var(--font-display); font-weight: 400; font-size: var(--fs-h3); letter-spacing: -0.02em; color: var(--ink-3); transition: color var(--t-fast); }
.row-name { font-family: var(--font-display); font-weight: 400; font-size: var(--fs-h3); line-height: 1.15; }
.row-addr, .row-len { font-size: var(--fs-sm); color: var(--ink-3); }
.row-len { text-align: right; white-space: nowrap; }
.row-go { align-self: center; color: var(--ink-3); transition: transform var(--t), color var(--t-fast); }
.row:hover, .row:focus-visible { color: var(--rust); padding-left: 0.6rem; }
.row:hover .row-year, .row:focus-visible .row-year { color: var(--rust); }
.row:hover .row-go { color: var(--rust); transform: translate(2px, -2px); }

.peek {
  --print-ink: 0;
  position: fixed;
  left: 0;
  top: 0;
  z-index: 80;
  width: 17rem;
  aspect-ratio: 4 / 3;
  pointer-events: none;
  box-shadow: var(--shadow-lg);
}
@media (hover: none) { .peek { display: none; } }

@media (max-width: 760px) {
  .row { grid-template-columns: 3.6rem minmax(0, 1fr) 1.25rem; row-gap: 0.15rem; gap: var(--sp-3); }
  .row-addr { grid-column: 2; }
  .row-len { display: none; }
  .row-go { grid-row: 1; grid-column: 3; }
}
</style>
