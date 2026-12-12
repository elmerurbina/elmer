import type { Localized } from '../lib/i18n';

const L = (en: string, es: string): Localized => ({ en, es });

/** Leadership roles — evidence, not adjectives. `model` is the 3D model beside it (src/scripts/scenes.ts). */
export const leadershipRoles: { role: Localized; context: string; detail: Localized; period?: string; url?: string; model?: string }[] = [
  {
    role: L('Founder & Project Leader', 'Fundador y Líder del Proyecto'),
    context: 'HatoMaster',
    detail: L(
      'Initiated the venture and lead a multidisciplinary team of seven across development, planning, marketing, design and business.',
      'Inicié el emprendimiento y lidero un equipo multidisciplinario de siete personas en desarrollo, planificación, marketing, diseño y negocio.',
    ),
    model: 'founder',
  },
  {
    role: L('Scrum Master & Team Coordinator', 'Scrum Master y Coordinador del Equipo'),
    context: 'HatoMaster',
    detail: L(
      'Coordinate development activities, sprint planning and project progress.',
      'Coordino las actividades de desarrollo, la planificación de sprints y el avance del proyecto.',
    ),
    model: 'scrum',
  },
  {
    role: L('Cofounder & Full Stack Developer', 'Cofundador y Desarrollador Full Stack'),
    context: 'CodeTree · codetreecompany.com',
    detail: L(
      'Cofounded this software company and work on it full stack: backend, frontend and infrastructure.',
      'Cofundé esta empresa de software y trabajo en ella full stack: backend, frontend e infraestructura.',
    ),
    url: 'https://codetreecompany.com',
    model: 'tree',
  },
  {
    role: L('Team Leader', 'Líder de Equipo'),
    context: 'EchoNic · INNOVATON UNI 2026',
    detail: L(
      'Led the EchoNic team through the INNOVATON UNI 2026 innovation competition.',
      'Lideré al equipo EchoNic en la competencia de innovación INNOVATON UNI 2026.',
    ),
    period: '2026',
    model: 'idea',
  },
  {
    role: L('Team Leader', 'Líder de Equipo'),
    context: 'Rally Nacional de Innovación',
    detail: L(
      'Three consecutive editions leading team EchoNic — first place at the UNI Juigalpa campus every year.',
      'Tres ediciones consecutivas liderando al equipo EchoNic: primer lugar en la sede UNI Juigalpa cada año.',
    ),
    period: '2024 — 2026',
    model: 'podium',
  },
  {
    role: L('Team Leader', 'Líder de Equipo'),
    context: 'Rally Latinoamericano de Innovación',
    detail: L(
      'Three consecutive editions leading team EchoNic — third place at the UNI Juigalpa campus every year.',
      'Tres ediciones consecutivas liderando al equipo EchoNic: tercer lugar en la sede UNI Juigalpa cada año.',
    ),
    period: '2024 — 2026',
    model: 'globe',
  },
];

/** Icon names refer to Lucide icons (https://lucide.dev/icons). */
export const softSkills: { icon: string; title: Localized; text: Localized }[] = [
  { icon: 'Compass', title: L('Strategic Leadership', 'Liderazgo estratégico'), text: L('Setting direction and keeping the team aligned with it.', 'Marcar el rumbo y mantener al equipo alineado con él.') },
  { icon: 'Scale', title: L('Decision-Making', 'Toma de decisiones'), text: L('Weighing trade-offs and committing with clarity.', 'Evaluar alternativas y decidir con claridad.') },
  { icon: 'Route', title: L('Strategic Planning', 'Planificación estratégica'), text: L('Turning goals into milestones and executable plans.', 'Convertir metas en hitos y planes ejecutables.') },
  { icon: 'Users', title: L('Team Management', 'Gestión de equipos'), text: L('Coordinating people with different backgrounds.', 'Coordinar personas con perfiles distintos.') },
  { icon: 'MessagesSquare', title: L('Communication', 'Comunicación'), text: L('Clear ideas for technical and non-technical audiences.', 'Ideas claras para públicos técnicos y no técnicos.') },
  { icon: 'Brain', title: L('Critical Thinking', 'Pensamiento crítico'), text: L('Questioning assumptions before building on them.', 'Cuestionar supuestos antes de construir sobre ellos.') },
  { icon: 'Puzzle', title: L('Problem-Solving', 'Resolución de problemas'), text: L('Breaking complex problems into solvable parts.', 'Dividir problemas complejos en partes resolubles.') },
  { icon: 'RefreshCw', title: L('Adaptability', 'Adaptabilidad'), text: L('Staying effective when context and constraints change.', 'Mantener la eficacia cuando cambian el contexto y las restricciones.') },
  { icon: 'Handshake', title: L('Collaboration', 'Colaboración'), text: L('Building on others’ strengths to deliver together.', 'Apoyarse en las fortalezas de otros para entregar juntos.') },
  { icon: 'Flag', title: L('Initiative & Ownership', 'Iniciativa y responsabilidad'), text: L('Starting projects and owning their outcomes.', 'Iniciar proyectos y hacerse cargo de sus resultados.') },
  { icon: 'Microscope', title: L('Research & Analytical Thinking', 'Investigación y pensamiento analítico'), text: L('Evidence-based reasoning and structured analysis.', 'Razonamiento basado en evidencia y análisis estructurado.') },
  { icon: 'Kanban', title: L('Project Management', 'Gestión de proyectos'), text: L('Scope, priorities and delivery under real deadlines.', 'Alcance, prioridades y entregas con plazos reales.') },
];

/** Project-management practices for the Experience section. */
export const pmPractices: { icon: string; label: Localized }[] = [
  { icon: 'RefreshCw', label: L('Agile methodologies', 'Metodologías ágiles') },
  { icon: 'Users', label: L('Scrum', 'Scrum') },
  { icon: 'Calendar', label: L('Sprint planning', 'Planificación de sprints') },
  { icon: 'Kanban', label: L('Jira project management', 'Gestión de proyectos en Jira') },
  { icon: 'Handshake', label: L('Team coordination', 'Coordinación de equipos') },
  { icon: 'FileText', label: L('Technical documentation', 'Documentación técnica') },
  { icon: 'Search', label: L('Requirements analysis', 'Análisis de requerimientos') },
  { icon: 'ShieldCheck', label: L('Software quality assurance', 'Aseguramiento de la calidad') },
  { icon: 'Layers', label: L('Product planning', 'Planificación de producto') },
  { icon: 'Target', label: L('Strategic execution', 'Ejecución estratégica') },
];
