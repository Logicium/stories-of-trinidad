<script setup lang="ts">
import { computed, ref } from 'vue'
import { content } from '@/data/site'
import type { Location } from '@/stores/locations'
import { listen, toggleListen } from '@/composables/useListen'
import { stopYear, stopStreet, stopLength, stopRoute } from '@/utils/stops'
import { Play, Pause, ArrowLeft, ArrowRight } from 'lucide-vue-next'

const props = defineProps<{ stops: Location[] }>()

const rail = ref<HTMLElement | null>(null)
const active = ref(0)
const here = computed(() => props.stops[active.value])

const step = () => {
  const lots = rail.value?.children
  return lots && lots.length > 1 ? (lots[1] as HTMLElement).offsetLeft - (lots[0] as HTMLElement).offsetLeft : 1
}
const onScroll = () => {
  if (rail.value) active.value = Math.min(props.stops.length - 1, Math.round(rail.value.scrollLeft / step()))
}
const go = (by: number) => rail.value?.scrollBy({ left: by * step() * 2, behavior: 'smooth' })
const bring = (id: number) => {
  const i = props.stops.findIndex((s) => s.id === id)
  if (i >= 0) rail.value?.scrollTo({ left: i * step(), behavior: 'smooth' })
}
defineExpose({ bring })

// A mouse can take hold of the street and pull it; touch and trackpads scroll it natively.
let drag: { x: number; left: number; moved: boolean } | null = null
const dragging = ref(false)
const onDown = (e: PointerEvent) => {
  if (e.pointerType === 'mouse' && e.button === 0 && rail.value) drag = { x: e.clientX, left: rail.value.scrollLeft, moved: false }
}
const onMove = (e: PointerEvent) => {
  if (!drag || !rail.value) return
  const dx = e.clientX - drag.x
  if (Math.abs(dx) > 6) drag.moved = dragging.value = true
  if (drag.moved) rail.value.scrollLeft = drag.left - dx
}
const onUp = () => {
  // the click that ends a pull must not open a stop
  if (drag?.moved) window.addEventListener('click', (e) => e.stopPropagation(), { capture: true, once: true })
  drag = null
  dragging.value = false
}
</script>

<template>
  <section id="walk" class="walk" aria-labelledby="walk-title">
    <div class="container">
      <div class="walk-head">
      <h2 id="walk-title" class="walk-title">{{ content.walk.title }}</h2>
      <p v-if="here" class="walk-here" aria-live="polite">
        <span>{{ stopStreet(here) }}</span>
        <span class="walk-count">{{ active + 1 }} of {{ stops.length }}</span>
      </p>
      <div class="walk-nav">
        <button aria-label="Earlier stops" :disabled="active === 0" @click="go(-1)"><ArrowLeft :size="18" :stroke-width="1.7" /></button>
        <button aria-label="Later stops" :disabled="active >= stops.length - 1" @click="go(1)"><ArrowRight :size="18" :stroke-width="1.7" /></button>
      </div>
      </div>
    </div>

    <ol
      ref="rail"
      class="walk-rail"
      :class="{ dragging }"
      @scroll.passive="onScroll"
      @pointerdown="onDown"
      @pointermove="onMove"
      @pointerup="onUp"
      @pointerleave="onUp"
    >
      <li v-for="(stop, i) in stops" :key="stop.id" class="lot" :class="{ live: listen.stop?.id === stop.id }">
        <p class="lot-year">{{ stopYear(stop) || '\u00A0' }}</p>
        <div class="lot-print print">
          <img :src="stop.images[0]?.url" :alt="stop.images[0]?.alt || stop.name" width="750" height="500" :loading="i < 4 ? 'eager' : 'lazy'" draggable="false" />
          <button class="lot-play" :aria-label="`${listen.playing && listen.stop?.id === stop.id ? 'Pause' : 'Play'} the story of ${stop.name}`" @click="toggleListen(stop)">
            <Pause v-if="listen.playing && listen.stop?.id === stop.id" :size="18" :stroke-width="1.8" />
            <Play v-else :size="18" :stroke-width="1.8" />
          </button>
        </div>
        <h3 class="lot-name"><RouterLink :to="stopRoute(stop.id)" draggable="false">{{ stop.name }}</RouterLink></h3>
        <p class="lot-meta">{{ stop.description }}<template v-if="stop.duration"> · {{ stopLength(stop) }}</template></p>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.walk { --edge: max(clamp(1.25rem, 5vw, 4rem), calc((100vw - var(--container)) / 2 + clamp(1.25rem, 5vw, 4rem))); padding-bottom: var(--sp-7); }
.walk-head {
  display: flex;
  align-items: baseline;
  gap: var(--sp-4);
  padding-top: var(--sp-3);
  padding-bottom: var(--sp-3);
  border-top: 1px solid var(--ink);
}
.walk-title, .walk-here {
  font-family: var(--font-label);
  font-size: var(--fs-sm);
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.walk-title { color: var(--ink); }
.walk-here { display: flex; gap: var(--sp-3); margin-left: auto; color: var(--rust); }
.walk-count { color: var(--ink-3); font-variant-numeric: tabular-nums; }
.walk-nav { display: flex; gap: 0.4rem; align-self: center; }
.walk-nav button {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid var(--line-2);
  transition: background var(--t-fast), color var(--t-fast), border-color var(--t-fast), opacity var(--t-fast);
}
.walk-nav button:hover:not(:disabled) { background: var(--ink); border-color: var(--ink); color: var(--paper); }
.walk-nav button:disabled { opacity: 0.3; }

.walk-rail {
  list-style: none;
  display: flex;
  gap: clamp(1rem, 2.4vw, 2.25rem);
  padding: var(--sp-3) var(--edge) var(--sp-2);
  overflow-x: auto;
  scroll-snap-type: x proximity;
  scroll-padding-left: var(--edge);
  scrollbar-width: none;
  cursor: grab;
}
.walk-rail::-webkit-scrollbar { display: none; }
.walk-rail.dragging { cursor: grabbing; scroll-snap-type: none; user-select: none; }

.lot { flex: 0 0 auto; width: clamp(15rem, 37svh, 22rem); scroll-snap-align: start; }
.lot-year {
  font-family: var(--font-display);
  font-size: var(--fs-display);
  font-weight: 400;
  line-height: 0.9;
  letter-spacing: -0.03em;
  color: var(--ink);
  margin-bottom: 0.9rem;
  transition: color var(--t);
}
.lot.live .lot-year { color: var(--rust); }
.lot-print { aspect-ratio: 4 / 3; margin-bottom: 0.9rem; }
.lot:hover .lot-print, .lot.live .lot-print { --print-ink: 0; }
.lot-play {
  position: absolute;
  left: 0.75rem;
  bottom: 0.75rem;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: var(--paper);
  color: var(--ink);
  box-shadow: var(--shadow);
  transition: background var(--t-fast), color var(--t-fast), transform var(--t-fast);
}
.lot-play:hover, .lot.live .lot-play { background: var(--rust); color: var(--paper); }
.lot-play:hover { transform: scale(1.08); }
.lot-name { font-size: var(--fs-h3); font-weight: 600; line-height: 1.15; margin-bottom: 0.3rem; }
.lot-name a { transition: color var(--t-fast); }
.lot-name a:hover { color: var(--rust); }
.lot-meta { font-size: var(--fs-sm); color: var(--ink-3); }

@media (max-width: 560px) {
  .walk-nav { display: none; }
  .lot { width: 74vw; }
}
</style>
