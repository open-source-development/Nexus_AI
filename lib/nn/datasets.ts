import { mulberry32, gaussian } from "@/lib/utils/rng";

export type Point = { x1: number; x2: number; label: 0 | 1 };

/**
 * Two interleaving half-circles — the classic non-linear toy problem.
 * Deterministic for a given seed.
 */
export function makeMoons(count: number, noise: number, seed: number): Point[] {
  const rng = mulberry32(seed);
  const half = Math.floor(count / 2);
  const points: Point[] = [];

  for (let i = 0; i < half; i++) {
    const angle = (Math.PI * i) / Math.max(1, half - 1);
    points.push({
      x1: Math.cos(angle) + gaussian(rng, 0, noise),
      x2: Math.sin(angle) + gaussian(rng, 0, noise),
      label: 0,
    });
  }

  for (let i = 0; i < count - half; i++) {
    const angle = (Math.PI * i) / Math.max(1, count - half - 1);
    points.push({
      x1: 1 - Math.cos(angle) + gaussian(rng, 0, noise),
      x2: 0.5 - Math.sin(angle) + gaussian(rng, 0, noise),
      label: 1,
    });
  }

  return points.sort((a, b) => a.x1 - b.x1 || a.x2 - b.x2);
}

/** Concentric circles: the inner ring is class 1, the outer ring class 0. */
export function makeCircles(count: number, noise: number, seed: number): Point[] {
  const rng = mulberry32(seed);
  const points: Point[] = [];

  for (let i = 0; i < count; i++) {
    const label: 0 | 1 = i % 2 === 0 ? 0 : 1;
    const radius = label === 0 ? 1 : 0.45;
    const angle = rng() * Math.PI * 2;
    points.push({
      x1: radius * Math.cos(angle) + gaussian(rng, 0, noise * 0.35),
      x2: radius * Math.sin(angle) + gaussian(rng, 0, noise * 0.35),
      label,
    });
  }

  return points;
}

export function bounds(points: readonly Point[]): { minX: number; maxX: number; minY: number; maxY: number } {
  const xs = points.map((p) => p.x1);
  const ys = points.map((p) => p.x2);
  const pad = 0.15;
  return {
    minX: Math.min(...xs) - pad,
    maxX: Math.max(...xs) + pad,
    minY: Math.min(...ys) - pad,
    maxY: Math.max(...ys) + pad,
  };
}
