<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import type { FilmBox, FilmTile, FilmWords } from './film'

/**
 * The opening film: the photo grid fills the screen, paper closes in around the mark and then between its
 * lines until they reach their true weight, and the photos in them give way to rust. It is painted on one
 * canvas, a frame at a time, and is clear wherever paper would be, so the page underneath (already paper,
 * its words fading in near the end) shows through. Nothing in the page is laid out or blended again while
 * it plays, which is what keeps it smooth on a phone.
 */
const props = defineProps<{ box: FilmBox; tiles: FilmTile[]; outline: string; words: FilmWords }>()
const emit = defineEmits<{ settle: []; done: [] }>()

// The mark's own drawing units.
const MARK = { x: 128, y: 128, w: 4544, h: 1914 }
// Just wider than the widest gap inside the mark: below this stroke, paper starts to open between the lines.
const GAPS = 540
const DEVELOP = 900
// how far through the last stretch the photos start turning to rust
const SETTLE = 0.42

const canvas = ref<HTMLCanvasElement>()
const ease = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2)
const clamp = (n: number) => Math.min(1, Math.max(0, n))

let alive = true
let frame = 0

/** A CSS color as red, green and blue from 0 to 1. */
const rgb = (name: string) => {
  const pen = document.createElement('canvas').getContext('2d')!
  pen.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return [1, 3, 5].map((i) => parseInt(String(pen.fillStyle).slice(i, i + 2), 16) / 255)
}

onMounted(async () => {
  const el = canvas.value!
  const { width: vw, height: vh } = el.getBoundingClientRect()
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const [W, H] = [Math.round(vw * dpr), Math.round(vh * dpr)]
  el.width = W
  el.height = H
  const ctx = el.getContext('2d')!

  const cols = vw > vh ? 7 : 4
  const rows = Math.floor(props.tiles.length / cols)
  const shape = new Path2D(props.outline)
  const k = props.box.w / MARK.w
  // A stroke this wide swells the lines until they reach the farthest corner of the screen: the whole grid shows.
  const OPEN = (2 * Math.hypot(Math.max(props.box.x, vw - props.box.x - props.box.w), Math.max(props.box.y, vh - props.box.y - props.box.h))) / k

  // Each photo becomes a one-ink print once, as it arrives: gray, multiplied onto paper, screened with rust.
  const [paper2, rust] = [rgb('--paper-2'), rgb('--rust')]
  const ink = getComputedStyle(document.documentElement).getPropertyValue('--rust').trim()
  const cw = Math.min(360, Math.ceil(W / cols))
  const ch = Math.round((cw * H * cols) / (W * rows))
  const prints: (HTMLCanvasElement | null)[] = []
  const readyAt: number[] = []
  const print = (img: HTMLImageElement) => {
    const c = Object.assign(document.createElement('canvas'), { width: cw, height: ch })
    const pen = c.getContext('2d', { willReadFrequently: true })!
    const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight)
    pen.drawImage(img, (cw - img.naturalWidth * s) / 2, (ch - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s)
    const px = pen.getImageData(0, 0, cw, ch)
    const d = px.data
    for (let i = 0; i < d.length; i += 4) {
      const gray = clamp(((0.2126 * d[i]! + 0.7152 * d[i + 1]! + 0.0722 * d[i + 2]!) / 255 - 0.5) * 1.15 + 0.5)
      for (let c = 0; c < 3; c++) d[i + c] = 255 * (1 - (1 - gray * paper2[c]!) * (1 - rust[c]!))
    }
    pen.putImageData(px, 0, 0)
    return c
  }
  const arriving = props.tiles.slice(0, cols * rows).map((t, i) => {
    const img = new Image()
    img.src = t.thumb
    return img.decode().then(() => {
      prints[i] = print(img)
      readyAt[i] = performance.now()
    }).catch(() => {})
  })
  // the grid appears whole: wait for the photos, but not long enough to hold up a slow connection
  await Promise.race([Promise.all(arriving), new Promise((r) => setTimeout(r, 2500))])
  if (!alive) return

  // The grid is put together on its own sheet and only redone while photos are still fading in.
  const wall = Object.assign(document.createElement('canvas'), { width: W, height: H })
  const wallPen = wall.getContext('2d')!
  const began = performance.now()
  let settled = false
  const hang = (now: number) => {
    if (settled) return
    wallPen.clearRect(0, 0, W, H)
    settled = true
    for (let i = 0; i < cols * rows; i++) {
      const shown = prints[i] ? clamp((now - Math.max(began + ((i * 37) % 900), readyAt[i]!)) / DEVELOP) : 0
      if (shown < 1) settled = false
      if (!shown) continue
      const [x0, y0] = [Math.round(((i % cols) * W) / cols), Math.round((Math.floor(i / cols) * H) / rows)]
      const [x1, y1] = [Math.round((((i % cols) + 1) * W) / cols), Math.round(((Math.floor(i / cols) + 1) * H) / rows)]
      wallPen.globalAlpha = 1 - (1 - shown) ** 3
      wallPen.drawImage(prints[i]!, x0, y0, x1 - x0, y1 - y0)
    }
  }

  const state = { swell: OPEN, solid: 0, zoom: 1 }
  const face = `${props.words.size}px ${getComputedStyle(el).fontFamily}`
  const paint = (now: number) => {
    hang(now)
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, W, H)
    ctx.lineJoin = 'miter'
    ctx.miterLimit = 6

    // 1. the shape the photos will show through, in the mark's own units at its final size and place
    ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * (props.box.x - MARK.x * k), dpr * (props.box.y - MARK.y * k))
    ctx.fill(shape, 'evenodd')
    if (state.swell > 0) {
      ctx.lineWidth = state.swell
      ctx.stroke(shape)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.font = face
    ctx.letterSpacing = `${props.words.spacing}px`
    ctx.fillText(props.words.text, props.words.x, props.words.baseline)
    if (state.swell > 0) {
      ctx.lineWidth = state.swell * k
      ctx.strokeText(props.words.text, props.words.x, props.words.baseline)
    }

    // 2. the photos, kept only where that shape is, drifting slowly closer
    ctx.globalCompositeOperation = 'source-in'
    ctx.setTransform(state.zoom, 0, 0, state.zoom, (W * (1 - state.zoom)) / 2, (H * (1 - state.zoom)) / 2)
    ctx.drawImage(wall, 0, 0)

    // 3. rust over the photos as the lines reach their true weight
    if (state.solid > 0) {
      ctx.globalCompositeOperation = 'source-atop'
      ctx.globalAlpha = state.solid
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.fillStyle = ink
      ctx.fillRect(0, 0, W, H)
    }
  }

  const run = (ms: number, step: (p: number) => void) => new Promise<void>((done) => {
    const t0 = performance.now()
    const tick = (t: number) => {
      if (!alive) return
      const p = clamp((t - t0) / ms)
      step(p)
      paint(t)
      if (p < 1) frame = requestAnimationFrame(tick)
      else done()
    }
    frame = requestAnimationFrame(tick)
  })

  await run(1500, (p) => (state.zoom = 1 + 0.03 * p))
  // paper closes in from the edges of the screen until it reaches the mark
  await run(1700, (p) => Object.assign(state, { swell: OPEN + (GAPS - OPEN) * ease(p), zoom: 1.03 + 0.05 * p }))
  // then opens between the lines, which thin down to their true weight; over the last two seconds
  // the photos turn to rust and the page's own words come up, so the film ends without a cut
  let settling = false
  await run(3400, (p) => {
    Object.assign(state, { swell: GAPS * (1 - p) ** 1.7, solid: ease(clamp((p - SETTLE) / (1 - SETTLE))), zoom: 1.08 + 0.1 * p })
    if (p >= SETTLE && !settling) emit('settle')
    settling = p >= SETTLE
  })
  emit('done')
})
onUnmounted(() => {
  alive = false
  cancelAnimationFrame(frame)
})
</script>

<template>
  <div class="film">
    <canvas ref="canvas" class="reel" aria-hidden="true"></canvas>
    <button class="skip" @click="emit('done')">Skip</button>
  </div>
</template>

<style scoped>
.film { position: fixed; inset: 0; z-index: 300; overflow: hidden; }
.reel { position: absolute; inset: 0; width: 100%; height: 100%; font-family: var(--font-display); }
.skip {
  position: absolute;
  right: 1.25rem;
  bottom: clamp(1.25rem, 6svh, 3.5rem);
  padding: 0.55rem 1.1rem;
  border-radius: 100px;
  background: var(--paper);
  color: var(--ink-2);
  font-size: var(--fs-sm);
}
.skip:hover { color: var(--rust); }
</style>
