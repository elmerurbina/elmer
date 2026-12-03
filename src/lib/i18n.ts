export type Lang = 'en' | 'es';

/** A string translated into every supported language. */
export type Localized = { en: string; es: string };
export type Text = string | Localized;

export const languages: Record<Lang, string> = { en: 'English', es: 'Español' };

/** Resolve a value that may be a plain string or a per-language object. */
export function tr(value: Text, lang: Lang): string {
  return typeof value === 'string' ? value : value[lang];
}

/** Prefix an internal path with the language segment ("/es/..." for Spanish). */
export function localePath(path: string, lang: Lang): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return lang === 'en' ? clean : `/es${clean === '/' ? '/' : clean}`;
}

/** Path of the same page in the other language. */
export function switchLangPath(pathname: string, to: Lang): string {
  const base = pathname.replace(/^\/es(?=\/|$)/, '') || '/';
  return localePath(base, to);
}
