import { reactive } from 'vue'

export const ENTERED = 'sot-entered'

/** Someone who has been through the opening, or asked for less motion, goes straight to the finished page. */
export const skipsOpening = () => !!localStorage.getItem(ENTERED) || matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * While the home page's opening plays, the header stays out of the picture. This is settled as the app
 * loads, before the home page itself has arrived, so the header never shows ahead of the opening.
 */
export const opening = reactive({ playing: location.pathname === '/' && !skipsOpening() })
