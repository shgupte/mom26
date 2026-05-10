export interface Slot {
  x: number;
  bottom: number;
  size: number;
  zIndex: number;
}

function buildSlots(): Slot[] {
  const rows = [
    { n: 13, bottom: 0,  size: 68, zIndex: 3, x0: 4,  x1: 96 },
    { n: 12, bottom: 24, size: 55, zIndex: 2, x0: 8,  x1: 92 },
    { n: 11, bottom: 46, size: 45, zIndex: 1, x0: 11, x1: 89 },
  ];
  const slots: Slot[] = [];
  rows.forEach(r => {
    for (let i = 0; i < r.n; i++) {
      const base = r.x0 + (i / (r.n - 1)) * (r.x1 - r.x0);
      // Deterministic jitter so server and client produce identical values
      const jitter = (((i * 2654435761 + slots.length * 40503) >>> 0) / 0xffffffff - 0.5) * 2 * 1.2;
      slots.push({
        x: Math.min(Math.max(base + jitter, 3), 97),
        bottom: r.bottom,
        size: r.size,
        zIndex: r.zIndex,
      });
    }
  });
  return slots;
}

export const SLOTS: Slot[] = buildSlots();
export const MAX_SLOTS = SLOTS.length;
