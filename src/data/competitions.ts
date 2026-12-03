import type { Localized } from '../lib/i18n';

/**
 * Competitions and innovation achievements.
 *
 * Photos for each edition are read from src/assets/images/competitions/<folder>/
 * and matched by year: a file named "2026-anything.jpg" belongs to the 2026 edition.
 * Editions with no photo yet show a labelled placeholder.
 */
export type Edition = {
  year: string;
  result: Localized;
  detail?: Localized;
  /** 'gold' | 'silver' | 'bronze' tint for podium results, 'none' for participation. */
  medal: 'gold' | 'silver' | 'bronze' | 'none';
};

export type Competition = {
  id: string;
  name: string;
  organizer?: Localized;
  folder: string;
  role: Localized;
  description: Localized;
  editions: Edition[];
};

const L = (en: string, es: string): Localized => ({ en, es });
const juigalpa = L('UNI Juigalpa campus', 'UNI, sede Juigalpa');

export const competitions: Competition[] = [
  {
    id: 'rally-nacional',
    name: 'Rally Nacional de Innovación',
    organizer: L('Nicaragua Innova', 'Nicaragua Innova'),
    folder: 'competitions/rally-nacional',
    role: L('Team Leader · EchoNic', 'Líder de equipo · EchoNic'),
    description: L(
      'Three consecutive editions leading team EchoNic, coordinating the development and presentation of innovative technological proposals.',
      'Tres ediciones consecutivas liderando al equipo EchoNic, coordinando el desarrollo y la presentación de propuestas tecnológicas innovadoras.',
    ),
    editions: [
      { year: '2024', result: L('First Place', 'Primer Lugar'), detail: juigalpa, medal: 'gold' },
      { year: '2025', result: L('First Place', 'Primer Lugar'), detail: juigalpa, medal: 'gold' },
      { year: '2026', result: L('First Place', 'Primer Lugar'), detail: juigalpa, medal: 'gold' },
    ],
  },
  {
    id: 'rally-latinoamericano',
    name: 'Rally Latinoamericano de Innovación',
    folder: 'competitions/rally-latinoamericano',
    role: L('Team Leader · EchoNic', 'Líder de equipo · EchoNic'),
    description: L(
      'Three consecutive editions leading team EchoNic through an international innovation challenge — from ideation to final presentation.',
      'Tres ediciones consecutivas liderando al equipo EchoNic en un reto internacional de innovación, desde la ideación hasta la presentación final.',
    ),
    editions: [
      { year: '2024', result: L('Third Place', 'Tercer Lugar'), detail: juigalpa, medal: 'bronze' },
      { year: '2025', result: L('Third Place', 'Tercer Lugar'), detail: juigalpa, medal: 'bronze' },
      { year: '2026', result: L('Third Place', 'Tercer Lugar'), detail: juigalpa, medal: 'bronze' },
    ],
  },
  {
    id: 'feria-ciencia',
    name: 'Feria de Ciencia y Tecnología — UNI',
    organizer: L('Universidad Nacional de Ingeniería, RUPAP', 'Universidad Nacional de Ingeniería, RUPAP'),
    folder: 'competitions/feria-ciencia',
    role: L('Participant · Web Pages category', 'Participante · categoría Páginas Web'),
    description: L(
      'National-level science and technology fair held at Universidad Nacional de Ingeniería, RUPAP.',
      'Feria de ciencia y tecnología de nivel nacional realizada en la Universidad Nacional de Ingeniería, RUPAP.',
    ),
    editions: [
      {
        year: '2023',
        result: L('Second Place', 'Segundo Lugar'),
        detail: L('Category: Web Pages · National level', 'Categoría: Páginas Web · Nivel nacional'),
        medal: 'silver',
      },
    ],
  },
  {
    id: 'hackathon-nicaragua',
    name: 'Hackathon Nicaragua',
    folder: 'competitions/hackathon-nicaragua',
    role: L('Participant', 'Participante'),
    description: L(
      'Collaborative, competitive development environments — building technology under pressure alongside multidisciplinary teams.',
      'Entornos de desarrollo colaborativos y competitivos: construir tecnología bajo presión junto a equipos multidisciplinarios.',
    ),
    editions: [
      { year: '2025', result: L('Participant', 'Participante'), detail: L('with Nicafy Tech', 'con Nicafy Tech'), medal: 'none' },
      { year: '2026', result: L('Participant', 'Participante'), detail: L('with HatoMaster', 'con HatoMaster'), medal: 'none' },
    ],
  },
];
