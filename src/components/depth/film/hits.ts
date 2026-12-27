/** Where the wheels of the tunnel are on screen right now, nearest first, so the page can put a link on them. */
export type TunnelHit = { slug: string; x: number; y: number; r: number };
export const tunnelHits: TunnelHit[] = [];
