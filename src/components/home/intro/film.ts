export interface FilmBox { x: number; y: number; w: number; h: number }
/** Where a line of type sits on the page, so the film can cut the same words out of the photos. */
export interface FilmWords { text: string; x: number; baseline: number; size: number; spacing: number }
export interface FilmTile { id: number; name: string; thumb: string }
