/** Lower edge of each fixed pot, in base-bet units. The last pot runs up to max win. */
export const MATH_BUCKET_LOWER_EDGES: readonly number[] = [
  0, 1, 2, 3, 4, 5, 6, 8, 10, 15, 20, 30, 40, 50, 60, 80, 100, 125, 150, 200,
  250, 300, 400, 500, 750, 1000, 2000, 5000, 10000,
];

export const MATH_BUCKET_COUNT = MATH_BUCKET_LOWER_EDGES.length;

/**
 * Index of the fixed pot for a win that did not hit max.
 * The last index is `[10000, max)` once a cap exists, otherwise `10000+`.
 */
export function mathBucketIndex(winMultiplier: number): number {
  const edges = MATH_BUCKET_LOWER_EDGES;
  if (!Number.isFinite(winMultiplier) || winMultiplier < edges[0]) {
    return 0;
  }

  for (let index = 0; index < edges.length - 1; index++) {
    if (winMultiplier < edges[index + 1]) {
      return index;
    }
  }

  return edges.length - 1;
}

export function mathBucketLabel(
  index: number,
  maxWinMultiplier: number | null
): string {
  const lower = MATH_BUCKET_LOWER_EDGES[index];
  const upper = MATH_BUCKET_LOWER_EDGES[index + 1];
  if (upper !== undefined) {
    return `${formatEdge(lower)}-${formatEdge(upper)}`;
  }

  if (
    maxWinMultiplier !== null &&
    Number.isFinite(maxWinMultiplier) &&
    maxWinMultiplier > lower
  ) {
    return `${formatEdge(lower)}-${formatEdge(maxWinMultiplier)}`;
  }

  return `${formatEdge(lower)}+`;
}

export function formatEdge(value: number): string {
  if (!Number.isFinite(value)) {
    return '0';
  }
  if (Number.isInteger(value)) {
    return String(value);
  }
  return String(Math.round(value * 100) / 100);
}
