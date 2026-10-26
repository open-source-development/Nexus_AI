import { mulberry32, shuffle } from "@/lib/utils/rng";

export type Split<T> = { train: T[]; test: T[] };

/** Deterministic hold-out split. */
export function trainTestSplit<T>(items: readonly T[], testRatio: number, seed: number): Split<T> {
  if (items.length === 0) return { train: [], test: [] };
  const ratio = Math.min(0.9, Math.max(0.05, testRatio));
  const shuffled = shuffle(items, mulberry32(seed));
  const testSize = Math.max(1, Math.round(items.length * ratio));
  return {
    test: shuffled.slice(0, testSize),
    train: shuffled.slice(testSize),
  };
}

/**
 * Stratified split: preserves class proportions in both folds.
 * Falls back to a plain split when a class has fewer than two members.
 */
export function stratifiedSplit<T>(
  items: readonly T[],
  labelOf: (item: T) => number,
  testRatio: number,
  seed: number,
): Split<T> {
  const rng = mulberry32(seed);
  const buckets = new Map<number, T[]>();
  for (const item of items) {
    const label = labelOf(item);
    const bucket = buckets.get(label) ?? [];
    bucket.push(item);
    buckets.set(label, bucket);
  }

  if ([...buckets.values()].some((bucket) => bucket.length < 2)) {
    return trainTestSplit(items, testRatio, seed);
  }

  const train: T[] = [];
  const test: T[] = [];
  for (const bucket of buckets.values()) {
    const shuffled = shuffle(bucket, rng);
    const testSize = Math.min(
      shuffled.length - 1,
      Math.max(1, Math.round(shuffled.length * testRatio)),
    );
    test.push(...shuffled.slice(0, testSize));
    train.push(...shuffled.slice(testSize));
  }

  return { train: shuffle(train, rng), test: shuffle(test, rng) };
}

/** Deterministic k-fold index assignment. */
export function kFoldAssignments(n: number, k: number, seed: number): number[] {
  const folds = Math.max(2, Math.min(k, n));
  const order = shuffle(
    Array.from({ length: n }, (_, i) => i),
    mulberry32(seed),
  );
  const assignment = new Array<number>(n).fill(0);
  order.forEach((index, position) => {
    assignment[index] = position % folds;
  });
  return assignment;
}
