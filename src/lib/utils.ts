import { clsx, type ClassValue } from "clsx";

/** Join class names, leaving out the empty ones. */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/** A readable, stable anchor id from a heading: "The 19 MB hero" → "the-19-mb-hero". */
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Whole minutes to read some prose, at 230 words a minute — a plain adult
 * reading rate for technical text, and never less than one.
 */
export function readingMinutes(texts: string[]): number {
  const words = texts.join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}

/** A headline as the site sets it: ending on a full stop, unless it already ends a sentence. */
export function withFullStop(headline: string): string {
  return /[.!?]$/.test(headline) ? headline : `${headline}.`;
}
