import type { Localized } from '../lib/i18n';

const L = (en: string, es: string): Localized => ({ en, es });

/**
 * Research & academic contributions.
 * Photos come from src/assets/images/research/ (file names starting with `photoPrefix`).
 */
export const research = [
  {
    id: 'programa-delfin-2026',
    program: 'XXXI Programa Delfín',
    year: '2026',
    photoPrefix: 'programa-delfin-2026',
    area: L('Circular Economy and Lean Manufacturing', 'Economía Circular y Manufactura Esbelta (Lean Manufacturing)'),
    focus: L(
      'The impact of Lean Manufacturing on productivity in the medical device industry during the 2021–2026 period.',
      'El impacto de la Manufactura Esbelta en la productividad de la industria de dispositivos médicos durante el período 2021–2026.',
    ),
    activities: [
      L('Systematic literature review', 'Revisión sistemática de literatura'),
      L('Bibliometric analysis', 'Análisis bibliométrico'),
      L('Scientific literature screening', 'Cribado de literatura científica'),
      L('Data analysis', 'Análisis de datos'),
      L('Research methodology', 'Metodología de investigación'),
      L('Academic collaboration', 'Colaboración académica'),
    ],
    tools: ['PRISMA', 'OpenAlex', 'Bibliometrix', 'Biblioshiny', 'VOSviewer', 'Mendeley'],
    publication: {
      status: L('Under review', 'En revisión'),
      journal: 'Revista RAI',
      institution: L('Universidad San Marcos, Costa Rica', 'Universidad San Marcos, Costa Rica'),
      note: L(
        'The resulting research article is currently under review, with potential publication in January 2027. Research carried out in collaboration with the university.',
        'El artículo resultante se encuentra actualmente en revisión, con posible publicación en enero de 2027. Investigación realizada en colaboración con la universidad.',
      ),
    },
    placeholders: [L('Research graphics', 'Gráficos de la investigación')],
  },
];
