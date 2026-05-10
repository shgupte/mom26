export interface FlowerGenome {
  hue: number;
  sat: number;
  lit: number;
  count: number;
  dist: number;
  pointed: boolean;
  aspect: number;
  width: number;
  opacity: number;
  jitter: number;
  double: boolean;
  cSize: number;
  curve: number;
  leaves: number;
}

function djb2(str: string): number {
  let h = 5381;
  for (let i = 0; i < str.length; i++) {
    h = (((h << 5) + h) + str.charCodeAt(i)) | 0;
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  return function () {
    seed |= 0;
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getGenome(text: string): FlowerGenome {
  const rng = mulberry32(djb2((text || "memory").toLowerCase().trim()));
  const pointed = rng() > 0.42;
  return {
    hue:     Math.floor(rng() * 360),
    sat:     52  + rng() * 38,
    lit:     57  + rng() * 20,
    count:   5   + Math.floor(rng() * 6),
    dist:    0.18 + rng() * 0.13,
    pointed,
    aspect:  0.5  + rng() * 0.9,
    width:   0.065 + rng() * 0.075,
    opacity: 0.78 + rng() * 0.22,
    jitter:  rng() * 15,
    double:  rng() > 0.55,
    cSize:   0.08 + rng() * 0.07,
    curve:   (rng() - 0.5) * 0.28,
    leaves:  rng() > 0.38 ? 2 : 1,
  };
}

export function genomeText(title: string, story?: string | null): string {
  return (title + (story ? " " + story : "")).toLowerCase().trim();
}
