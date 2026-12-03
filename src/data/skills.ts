import type { Localized } from '../lib/i18n';

const L = (en: string, es: string): Localized => ({ en, es });

/** Technical skills by category. No proficiency levels on purpose. */
export const skillGroups: { icon: string; title: Localized; items: (string | Localized)[] }[] = [
  {
    icon: 'CodeXml',
    title: L('Programming Languages', 'Lenguajes de programación'),
    items: ['Python', 'JavaScript', 'TypeScript', 'C#', 'HTML', 'CSS'],
  },
  {
    icon: 'Server',
    title: L('Backend Development', 'Desarrollo backend'),
    items: ['Django', 'Django REST Framework', 'REST APIs', 'PostgreSQL', 'Redis', 'Celery'],
  },
  {
    icon: 'Monitor',
    title: L('Frontend Development', 'Desarrollo frontend'),
    items: ['React', 'Astro', 'Vite', L('Responsive Web Development', 'Desarrollo web responsivo')],
  },
  {
    icon: 'Smartphone',
    title: L('Mobile Development', 'Desarrollo móvil'),
    items: ['Kotlin', 'Android Studio', 'React Native', L('Native Android development', 'Desarrollo nativo para Android'), L('Mobile application development', 'Desarrollo de aplicaciones móviles')],
  },
  {
    icon: 'Sparkles',
    title: L('Artificial Intelligence & Data', 'Inteligencia Artificial y Datos'),
    items: [
      L('AI integration', 'Integración de IA'),
      'Model Context Protocol (MCP)',
      L('Computer Vision', 'Visión por computadora'),
      L('Data Analysis', 'Análisis de datos'),
      L('Statistical Analysis', 'Análisis estadístico'),
      L('Machine Learning fundamentals', 'Fundamentos de Machine Learning'),
    ],
  },
  {
    icon: 'Cloud',
    title: L('Infrastructure & Tools', 'Infraestructura y herramientas'),
    items: ['AWS', 'Git & GitHub', 'Docker', 'Jira', 'CI/CD', 'PostgreSQL'],
  },
];
