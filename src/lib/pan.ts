/**
 * How long a screenshot takes to pan once down its length, in seconds, as a
 * CSS time for --pan. A steady pace: about 1.75s per image-width of page
 * (roughly 230px/s through a 390px window), so a long page takes longer to
 * pass than a short one, the way scrolling it would. Held between 2.5s and
 * 10s so neither a short page flicks by nor a very long one crawls.
 */
export function panDuration(width: number, height: number): string {
  const seconds = Math.min(10, Math.max(2.5, (height / width) * 1.75));
  return `${seconds.toFixed(2)}s`;
}
