import { reactive } from 'vue'
import type { LocationData } from '@/data/locations'

/**
 * One narration at a time across the whole site: any stop can be played where it stands, the bar at the
 * foot of the screen follows it, and it keeps playing from page to page.
 */
export const listen = reactive({
  stop: null as LocationData | null,
  /** shown ready on its own story page, not yet played */
  cued: false,
  playing: false,
  failed: false,
  time: 0,
  duration: 0,
})

let audio: HTMLAudioElement | null = null

const player = () => {
  if (audio) return audio
  audio = new Audio()
  audio.preload = 'metadata'
  audio.addEventListener('timeupdate', () => (listen.time = audio!.currentTime))
  audio.addEventListener('loadedmetadata', () => (listen.duration = audio!.duration))
  audio.addEventListener('play', () => (listen.playing = true))
  audio.addEventListener('pause', () => (listen.playing = false))
  audio.addEventListener('ended', () => (listen.time = 0))
  audio.addEventListener('error', () => {
    listen.failed = true
    listen.playing = false
  })
  return audio
}

export function toggleListen(stop: LocationData) {
  const a = player()
  if (listen.stop?.id !== stop.id) {
    Object.assign(listen, { stop, failed: false, time: 0, duration: 0 })
    a.src = stop.audioUrl
  }
  listen.cued = false
  if (a.paused) a.play().catch(() => (listen.failed = true))
  else a.pause()
}

/** Called inside a tap, so a narration chosen a moment later (once location answers) is still allowed to play. */
export function primeListen(stop: LocationData) {
  if (listen.stop) return
  const a = player()
  a.src = stop.audioUrl
  a.play().then(() => !listen.stop && a.pause()).catch(() => {})
}

/** A story page puts its own narration in the bar, ready to play, unless another one is playing. */
export function cueListen(stop: LocationData) {
  if (listen.playing || listen.stop?.id === stop.id) return
  Object.assign(listen, { stop, cued: true, failed: false, time: 0, duration: 0 })
  player().src = stop.audioUrl
}

/** Leaving that page takes a narration nobody played out of the bar again. */
export function uncueListen() {
  if (listen.cued) closeListen()
}

export function seekListen(fraction: number) {
  if (audio && listen.duration) audio.currentTime = Math.min(1, Math.max(0, fraction)) * listen.duration
}

export function closeListen() {
  audio?.pause()
  Object.assign(listen, { stop: null, cued: false })
}

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
