<script setup lang="ts">
import { listen, toggleListen, seekListen, closeListen, clock } from '@/composables/useListen'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { stopRoute } from '@/utils/stops'
import { Play, Pause, X, ArrowUpRight } from 'lucide-vue-next'

const route = useRoute()
const onItsPage = computed(() => route.name === 'location' && Number(route.params.id) === listen.stop?.id)

const seek = (e: MouseEvent) => {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  seekListen((e.clientX - r.left) / r.width)
}
</script>

<template>
  <transition name="bar">
    <aside v-if="listen.stop" class="listen" aria-label="Now playing">
      <button class="listen-play" :aria-label="listen.playing ? 'Pause' : 'Play'" @click="toggleListen(listen.stop)">
        <Pause v-if="listen.playing" :size="18" :stroke-width="1.8" />
        <Play v-else :size="18" :stroke-width="1.8" />
      </button>

      <div class="listen-main">
        <p class="listen-name">{{ listen.stop.name }}</p>
        <p v-if="listen.failed" class="listen-note" role="alert">This story's audio could not load.</p>
        <div v-else class="listen-track" role="slider" aria-label="Position in the story" :aria-valuenow="Math.round(listen.time)" :aria-valuemax="Math.round(listen.duration)" @click="seek">
          <span class="listen-fill" :style="{ width: listen.duration ? `${(listen.time / listen.duration) * 100}%` : '0%' }"></span>
        </div>
      </div>

      <span v-if="!listen.failed" class="listen-time">{{ clock(listen.time) }}</span>
      <RouterLink v-if="!onItsPage" class="listen-open" :to="stopRoute(listen.stop.id)">
        <span>Open the story</span><ArrowUpRight :size="16" :stroke-width="1.7" />
      </RouterLink>
      <button class="listen-close" aria-label="Stop listening" @click="closeListen"><X :size="18" :stroke-width="1.7" /></button>
    </aside>
  </transition>
</template>

<style scoped>
.listen {
  position: fixed;
  left: 50%;
  bottom: clamp(0.75rem, 2.5vw, 1.5rem);
  z-index: 90;
  transform: translateX(-50%);
  width: min(44rem, calc(100% - 1.5rem));
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.55rem 0.9rem 0.55rem 0.55rem;
  border-radius: 100px;
  background: var(--ink);
  color: var(--paper);
  box-shadow: var(--shadow-lg);
}
.listen-play {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--paper);
  color: var(--ink);
}
.listen-main { flex: 1; min-width: 0; }
.listen-name {
  font-family: var(--font-display);
  font-size: var(--fs-body);
  line-height: 1.2;
  color: var(--paper);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 0.4rem;
}
.listen-note { font-size: var(--fs-sm); color: var(--brass-2); }
.listen-track { height: 12px; display: flex; align-items: center; cursor: pointer; background: linear-gradient(var(--line-on-dark), var(--line-on-dark)) center / 100% 2px no-repeat; }
.listen-fill { height: 2px; background: var(--brass-2); }
.listen-time { font-size: var(--fs-sm); font-variant-numeric: tabular-nums; color: color-mix(in srgb, var(--paper) 65%, transparent); }
.listen-open {
  display: inline-flex;
  align-items: center;
  gap: 0.35em;
  font-family: var(--font-label);
  font-size: var(--fs-sm);
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  white-space: nowrap;
  transition: color var(--t-fast);
}
.listen-open:hover { color: var(--brass-2); }
.listen-close { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; color: color-mix(in srgb, var(--paper) 65%, transparent); }
.listen-close:hover { color: var(--paper); }

.bar-enter-active, .bar-leave-active { transition: opacity var(--t), transform var(--t); }
.bar-enter-from, .bar-leave-to { opacity: 0; transform: translate(-50%, 16px); }

@media (max-width: 560px) {
  .listen { gap: 0.7rem; }
  .listen-open span, .listen-time { display: none; }
}
</style>
