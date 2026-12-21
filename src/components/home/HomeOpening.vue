<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { content } from '@/data/site'
import { useLocationsStore, type Location } from '@/stores/locations'
import { Play, MapPin, Loader2, Volume2, VolumeX } from 'lucide-vue-next'
import { ENTERED, opening, skipsOpening } from '@/composables/useOpening'
import IntroFilm from './intro/IntroFilm.vue'
import type { FilmTile, FilmWords } from './intro/film'

defineProps<{ first?: Location; status: string; distance: string | null }>()
const emit = defineEmits<{ start: [sound: boolean] }>()

const skip = skipsOpening()
opening.playing = !skip

const store = useLocationsStore()
const tiles = computed<FilmTile[]>(() => store.locations.map((s) => ({ id: s.id, name: s.name, thumb: `/images/thumb/${s.id}.webp` })))
const root = ref<HTMLElement>()
const brick = ref<HTMLElement>()
const title = ref<HTMLElement>()
const box = ref({ x: 0, y: 0, w: 0, h: 0 })
const words = ref<FilmWords>({ text: '', x: 0, baseline: 0, size: 0, spacing: 0 })
const outline = ref('')
const ready = ref(skip)
const filming = ref(false)
const sound = ref(true)

const start = () => {
  localStorage.setItem(ENTERED, '1')
  emit('start', sound.value)
}

// The page's own title, words and header come up under the film's last two seconds.
const settle = () => {
  opening.playing = false
  ready.value = true
}
const wrap = () => {
  document.documentElement.style.overflow = ''
  settle()
  filming.value = false
}
const roll = async () => {
  scrollTo(0, 0)
  // the brick sits lower until the serif arrives, and the film has to land exactly on it
  await Promise.all([nextTick(), document.fonts.ready])
  // measured against the page itself, because the page is still sliding in from its route transition
  const page = root.value!.parentElement!.getBoundingClientRect()
  const b = brick.value!.getBoundingClientRect()
  box.value = { x: b.left - page.left, y: b.top - page.top, w: b.width, h: b.height }
  const t = title.value!
  const face = getComputedStyle(t)
  const pen = document.createElement('canvas').getContext('2d')!
  pen.font = `${face.fontSize} ${face.fontFamily}`
  const size = parseFloat(face.fontSize)
  const r = t.getBoundingClientRect()
  // an inline box is as tall as the font's own ascent plus descent, so its top plus the ascent is the baseline
  words.value = { text: t.textContent ?? '', x: r.left - page.left, baseline: r.top - page.top + pen.measureText('S').fontBoundingBoxAscent, size, spacing: parseFloat(face.letterSpacing) || 0 }
  document.documentElement.style.overflow = 'hidden'
  filming.value = true
}

onMounted(async () => {
  // a straight-line copy of the mark: light enough to redraw at a new weight on every frame
  const svg = skip ? '' : await fetch('/trinidad-brick-lines.svg').then((r) => r.text()).catch(() => '')
  outline.value = / d="([^"]+)"/.exec(svg)?.[1] ?? ''
  if (outline.value) roll()
  else wrap()
})
onUnmounted(wrap)
</script>

<template>
  <header ref="root" class="opening" :class="{ ready, arriving: !skip }">
    <div class="container opening-grid">
      <!-- "Stories of" over the brick reads as one title: the brick is the word Trinidad -->
      <h1 class="opening-title"><span ref="title">{{ content.hero.titleLine }}</span><span class="sr-only"> {{ content.hero.titleEmph }}</span></h1>
      <div ref="brick" class="opening-brick">
        <!-- The mark is one flat shape, so the cream file doubles as a mask for the rust-on-paper colorway -->
        <div class="opening-fill" role="img" aria-label="Trinidad"></div>
      </div>

      <p class="opening-lead">{{ content.hero.lead }}</p>

      <div class="opening-act">
        <button class="opening-cta" @click="start">
          <span class="opening-cta-ic"><Play :size="18" :stroke-width="1.8" /></span>
          <span class="opening-cta-text">
            <span>{{ content.hero.start }}</span>
            <span v-if="first" class="opening-cta-stop">{{ first.name }}</span>
          </span>
        </button>
        <div class="opening-meta">
          <button class="opening-sound" :aria-pressed="sound" @click="sound = !sound">
            <Volume2 v-if="sound" :size="15" :stroke-width="1.8" />
            <VolumeX v-else :size="15" :stroke-width="1.8" />
            {{ sound ? content.hero.soundOn : content.hero.soundOff }}
          </button>
          <span v-if="status === 'prompting'" class="opening-geo"><Loader2 class="spin" :size="15" :stroke-width="1.8" /> Finding you…</span>
          <span v-else-if="distance" class="opening-geo"><MapPin :size="15" :stroke-width="1.8" /> {{ distance }} from where you stand</span>
        </div>
      </div>
    </div>

    <!-- on the body: while the page slides in, its transform would size a fixed layer to the whole page, not the screen -->
    <Teleport to="body">
      <Transition name="film">
        <IntroFilm v-if="filming" :box="box" :tiles="tiles" :outline="outline" :words="words" @settle="settle" @done="wrap" />
      </Transition>
    </Teleport>
  </header>
</template>

<style scoped>
/* top-aligned, so the brick never moves when the text under it changes height: the film lands on it exactly */
.opening { min-height: 100svh; padding-top: clamp(5.5rem, 13svh, 8.5rem); background: var(--paper); }
.opening-grid {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  column-gap: var(--sp-4);
  row-gap: clamp(1.5rem, 5svh, 3rem);
  align-items: end;
  padding-top: var(--sp-4);
  padding-bottom: var(--sp-5);
}
.opening-brick {
  position: relative;
  grid-column: 1 / -1;
  /* the brick gives way on a short screen so the button stays above the fold */
  max-width: max(320px, calc((100svh - 28rem) * 2.374));
  aspect-ratio: 4544 / 1914;
}
.opening-fill {
  position: absolute;
  inset: 0;
  background: var(--rust);
  -webkit-mask: url('/trinidad-brick-cream.svg') center / contain no-repeat;
  mask: url('/trinidad-brick-cream.svg') center / contain no-repeat;
}
/* the film ends on the same rust lines the page holds, so it only needs to lift away */
.film-leave-active { transition: opacity 400ms var(--ease-out); }
.film-leave-to { opacity: 0; }

/* no movement on the title or the brick: the film hands over to them in place */
.opening-title { grid-column: 1 / -1; margin-bottom: calc(clamp(1.5rem, 5svh, 3rem) * -0.6); font-size: var(--fs-display); line-height: 1; color: var(--rust); }
.opening-lead { grid-column: 1 / span 7; max-width: 34rem; font-size: var(--fs-body); line-height: 1.55; color: var(--ink-2); }
.opening-title, .opening-fill, .opening-lead, .opening-act { opacity: 0; }
.ready .opening-title, .ready .opening-fill, .ready .opening-lead, .ready .opening-act { opacity: 1; }
/* after the film, the words come up slowly under its last two seconds */
.arriving .opening-title, .arriving .opening-fill { transition: opacity 900ms var(--ease-out); }
.arriving .opening-lead, .arriving .opening-act { transition: opacity 1800ms var(--ease-out), transform 1800ms var(--ease-out); }
.arriving:not(.ready) .opening-lead, .arriving:not(.ready) .opening-act { transform: translateY(14px); }

.opening-act { grid-column: 9 / -1; }
.opening:not(.ready) .opening-act { pointer-events: none; }
.opening-cta {
  display: inline-flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.6rem 1.6rem 0.6rem 0.6rem;
  border-radius: 100px;
  background: var(--ink);
  color: var(--paper);
  text-align: left;
  transition: background var(--t-fast), transform var(--t-fast);
}
.opening-cta:hover { background: var(--rust); transform: translateY(-2px); }
.opening-cta-ic {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: var(--paper);
  color: var(--ink);
}
.opening-cta-text { display: flex; flex-direction: column; line-height: 1.2; }
.opening-cta-text > :first-child { font-size: var(--fs-body); font-weight: 600; }
.opening-cta-stop { font-size: var(--fs-sm); opacity: 0.7; }

.opening-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.25rem;
  margin-top: 1.1rem;
  font-size: var(--fs-sm);
  color: var(--ink-3);
}
.opening-sound, .opening-geo { display: inline-flex; align-items: center; gap: 0.45em; }
.opening-sound { color: var(--ink-2); }
.opening-sound:hover { color: var(--rust); }
.opening-geo .spin { animation: spin 0.9s linear infinite; color: var(--rust); }
@keyframes spin { to { transform: rotate(360deg); } }

@media (max-width: 960px) {
  .opening-lead, .opening-act { grid-column: 1 / -1; }
}
</style>
