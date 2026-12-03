import type { ImageMetadata } from 'astro';

/**
 * Every image under src/assets/images, loaded at build time.
 * Galleries are driven by folders: drop a new photo into the right folder
 * and it appears on the site after the next build — no code changes needed.
 */
const all = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/images/**/*.{jpg,jpeg,png,webp,avif}',
  { eager: true },
);

export type SiteImage = { src: ImageMetadata; file: string; path: string };

const entries: SiteImage[] = Object.entries(all)
  .map(([path, mod]) => ({
    src: mod.default,
    path,
    file: path.split('/').pop()!.replace(/\.[^.]+$/, ''),
  }))
  .sort((a, b) => a.path.localeCompare(b.path, undefined, { numeric: true }));

/**
 * Images inside `folder` (relative to src/assets/images), optionally only those
 * whose file name starts with `prefix` (e.g. "2026" for a given edition).
 */
export function imagesIn(folder: string, prefix = ''): SiteImage[] {
  const dir = `/src/assets/images/${folder.replace(/^\/|\/$/g, '')}/`;
  return entries.filter(
    (e) => e.path.startsWith(dir) && !e.path.slice(dir.length).includes('/') && e.file.startsWith(prefix),
  );
}

/** "2025-awards-ceremony" -> "Awards ceremony" */
export function humanize(file: string): string {
  const s = file.replace(/^\d+[-_]?/, '').replace(/^\d{4}[-_]?/, '').replace(/[-_]+/g, ' ').trim();
  return s ? s[0].toUpperCase() + s.slice(1) : file;
}
