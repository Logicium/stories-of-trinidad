import type { LocationData } from '@/data/locations'

/** "Built 1879" -> "1879" */
export const stopYear = (s: LocationData) => /\d{4}/.exec(s.era ?? '')?.[0] ?? ''

/** "125-137 N. Commercial St." -> "N. Commercial St." */
export const stopStreet = (s: LocationData) => s.description.replace(/^[\d\s-]+/, '')

/** "6 min listen" -> "6 min" */
export const stopLength = (s: LocationData) => (s.duration ?? '').replace(/\s*listen$/, '')

export const DISTRICTS = ['N. Commercial St.', 'E. Main St.', 'W. Main St.', 'Around downtown'] as const
export type District = (typeof DISTRICTS)[number]

export const stopDistrict = (s: LocationData): District => {
  const a = s.description.toLowerCase()
  if (a.includes('commercial')) return 'N. Commercial St.'
  if (a.includes('e. main')) return 'E. Main St.'
  if (a.includes('w. main')) return 'W. Main St.'
  return 'Around downtown'
}

export const stopRoute = (id: number) => ({ name: 'location', params: { id } })
