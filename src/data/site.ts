import { reactive } from 'vue'

/**
 * The tour's copy, lifted into one reactive object.
 *
 * Everything here is prose on the public screens: the hero, the index
 * heading, the collapsible route section and the footer. It lives in one
 * place for one reason: the Apotome editor kit edits a single reactive tree,
 * and the published overlay from the studio is merged onto this object at
 * boot.
 *
 * The stops are deliberately NOT here. They live in locations.ts with their
 * coordinates, audio, images and transcripts, which is tour data rather than
 * site copy: an editor that let someone retype a building's latitude in a
 * contenteditable would be a liability, not a feature.
 *
 * Components render from `content` and nothing else, so an edit published
 * through the studio reaches visitors without a deploy.
 */
export const content = reactive({
  header: {
    locale: 'Trinidad · Colorado',
    backLabel: 'All Stops',
    scanLabel: 'Scan',
    wordmarkLine: 'Stories of',
    wordmarkName: 'Trinidad',
  },

  story: {
    play: 'Play the story',
    pause: 'Pause',
  },

  hero: {
    titleLine: 'Stories of',
    titleEmph: 'Trinidad',
    lead: 'A self-guided audio walking tour of historic downtown Trinidad, Colorado. Forty-two buildings tell their own stories. Press play on any of them, here or on the street.',
    start: 'Start the walk',
    soundOn: 'Sound on',
    soundOff: 'Sound off',
  },

  walk: {
    title: 'The walk',
  },

  nearby: {
    title: 'Share your location and the walk starts where you stand.',
    locate: 'Use my location',
  },

  index: {
    title: 'Every stop on the walk',
    all: 'All streets',
  },

  footer: {
    wordmarkLine: 'Stories of',
    wordmarkName: 'Trinidad',
    noteLead: 'A self-guided heritage tour of Trinidad, Colorado.',
    noteTrail: 'Scan a marker, press play, and walk into the past.',
    attributionLead: 'Tour narratives adapted from',
    attributionWork: 'A Walk Through the History of Trinidad',
    attributionTrail:
      'by Gerald H. Stokes, produced by the Trinidad Tourism Board. Audio and photographs courtesy of',
    attributionLinkLabel: 'Your Audio Tour',
    attributionLinkUrl:
      'https://youraudiotour.com/tours/a-walk-through-the-history-of-trinidad/',
    credit: 'Trinidad · Colorado · USA',
  },
})
