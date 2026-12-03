import type { ImageMetadata } from 'astro';
import type { Project } from '../data/projects';
import { imagesIn, humanize } from './images';
import { tr, type Lang } from './i18n';

export type MediaItem = { src: ImageMetadata; alt: string; file: string; external: boolean };

/** All images of a project (its own folder first, then extra folders), with captions. */
export function projectMedia(p: Project, lang: Lang): MediaItem[] {
  const own = imagesIn(`projects/${p.slug}`).map((img) => ({
    src: img.src,
    file: img.file,
    external: false,
    alt: p.captions?.[img.file] ? `${p.name} — ${tr(p.captions[img.file], lang)}` : `${p.name} — ${humanize(img.file)}`,
  }));
  const extra = (p.extraImages ?? []).flatMap((x) =>
    imagesIn(x.folder, x.prefix).map((img) => ({
      src: img.src,
      file: img.file,
      external: true,
      alt: x.caption ? tr(x.caption, lang) : `${p.name} — ${humanize(img.file)}`,
    })),
  );
  return [...own, ...extra];
}

export const accentText: Record<Project['accent'], string> = {
  green: 'text-forest-bright',
  blue: 'text-tech-bright',
  purple: 'text-ai-bright',
  gold: 'text-gold',
};

export const statusTone: Record<NonNullable<Project['status']>['tone'], string> = {
  live: 'bg-forest-bright',
  progress: 'bg-ai-bright',
  launch: 'bg-gold',
  neutral: 'bg-tech-bright',
};
