import type { APIRoute, GetStaticPaths } from 'astro';
import { buildCv } from '../../lib/cv';
import { ui } from '../../data/ui';
import type { Lang } from '../../lib/i18n';

/** /cv/elmer-urbina-meneses-cv-en.pdf and /cv/elmer-urbina-meneses-cv-es.pdf, generated at build time. */
export const getStaticPaths = (() =>
  (['en', 'es'] as Lang[]).map((lang) => ({ params: { file: ui[lang].cv.file }, props: { lang } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const pdf = await buildCv(props.lang as Lang);
  return new Response(new Uint8Array(pdf), { headers: { 'Content-Type': 'application/pdf' } });
};
