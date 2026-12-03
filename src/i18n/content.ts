import type { ImageMetadata } from 'astro';
import hatomaster from '../assets/projects/hatomaster.png';
import freudia from '../assets/projects/freudia.png';
import signbridge from '../assets/projects/signbrigde.jpeg';
import stockflow from '../assets/projects/stockflow.png';
import dataanalysis from '../assets/projects/dataanalysis.png';

export type Lang = 'en' | 'es';

export const languages: Record<Lang, string> = { en: 'English', es: 'Español' };

export const contact = {
  email: 'elmerurbina570@gmail.com',
  whatsapp: { label: '+505 7796 6272', href: 'https://wa.me/50577966272' },
  linkedin: 'https://www.linkedin.com/in/elmer-urbina-meneses-290a3b208',
  github: 'https://github.com/elmerurbina',
};

export const techStack = [
  'Python', 'Django', 'PostgreSQL', 'MySQL', 'SQL Server', 'n8n', 'scikit-learn',
  'TensorFlow', 'PyTorch', 'NumPy', 'Matplotlib', 'Seaborn', 'OpenCV', 'Docker',
  'React', 'Jira', 'GitHub', 'Postman',
];

export const hatomasterStack = ['Backend architecture', 'Offline-first sync', 'Multi-farm', 'Role-based access', 'Analytics', 'AI assistant'];

type Project = { title: string; desc: string; image: ImageMetadata; tags: string[] };

const projectImages = { freudia, signbridge, stockflow, dataanalysis };

export const hatomasterImage = hatomaster;

const en = {
  meta: {
    title: 'Elmer Urbina — AI Developer & Backend Engineer',
    description:
      'Elmer Urbina: programmer, researcher and AI enthusiast focused on machine learning, data science, backend engineering and responsible innovation.',
  },
  nav: {
    projects: 'Projects',
    about: 'Vision',
    achievements: 'Achievements',
    skills: 'Skills',
    contact: 'Contact',
  },
  hero: {
    greeting: "Hi, I'm Elmer Urbina",
    titleA: 'Empowering the future with',
    rotating: ['AI', 'Machine Learning', 'Data Science', 'Backend Systems'],
    lead:
      'A passionate programmer, researcher and AI enthusiast with a focus on machine learning, data science, and responsible innovation.',
    sub:
      'Currently exploring the essence of AI, its ethical implications, and how it can transform our future — while preparing an academic paper on its metaphysical and practical dimensions.',
    ctaProjects: 'View my work',
    ctaContact: "Let's talk",
    stats: [
      { value: '5', label: 'Innovation awards' },
      { value: '5+', label: 'Shipped projects' },
      { value: '2', label: 'Languages' },
    ],
  },
  featured: {
    eyebrow: 'Featured project',
    title: 'HatoMaster',
    tagline: 'Livestock management software — your herd in order, even without signal.',
    desc:
      'A SaaS platform built for Nicaraguan cattle ranchers. It replaces paper notebooks with a digital record that follows every animal from birth to sale, and keeps working in the pasture with no internet, syncing automatically once a connection is back.',
    rolesLabel: 'My role',
    roles: ['Project Lead', 'Backend Developer'],
    contributions: [
      'Led the team end to end: product direction, planning and field validation with ranchers.',
      'Designed and built the backend: data model, business logic, multi-farm architecture and role-based permissions.',
      'Built the offline-first sync flow so records saved on the phone upload on their own when signal returns.',
      'Shipped costs, accounting, cash-flow and analytics modules powering ranchers’ decisions.',
    ],
    modulesLabel: 'Key modules',
    modules: [
      'Smart inventory by lots',
      'Health & vaccination alerts',
      'Milk production',
      'Reproductive cycles',
      'Operating costs & accounting',
      'Multi-farm management',
      'Employees & roles',
      'Cattle trading',
    ],
    highlights: [
      { value: '8', label: 'Core modules' },
      { value: '100%', label: 'Works offline' },
      { value: 'AI', label: 'Built-in assistant' },
    ],
    visit: 'Visit hatomaster.online',
  },
  projects: {
    eyebrow: 'Portfolio',
    title: 'More projects',
    items: [
      {
        title: 'Freud IA',
        desc: 'An AI-driven assistant for mental health, using AI agents to manage different psychological problems and offer tailored support.',
        image: projectImages.freudia,
        tags: ['AI Agents', 'NLP', 'Health'],
      },
      {
        title: 'SignBridge',
        desc: 'A computer vision project enabling communication through American Sign Language (ASL). It transcribes speech to signs and interprets signs to text in real time.',
        image: projectImages.signbridge,
        tags: ['Computer Vision', 'OpenCV', 'Accessibility'],
      },
      {
        title: 'StockFlow',
        desc: 'A tool for real-time stock analysis and inventory management, developed collaboratively with a team.',
        image: projectImages.stockflow,
        tags: ['Full Stack', 'Analytics', 'Teamwork'],
      },
      {
        title: 'Data Analysis Project',
        desc: 'An open-source project for statistical analysis, providing tools for solving specific statistical problems.',
        image: projectImages.dataanalysis,
        tags: ['Open Source', 'Statistics', 'Python'],
      },
    ] as Project[],
  },
  about: {
    eyebrow: 'Values & Vision',
    title: 'Technology with purpose',
    p1: 'My work is grounded in the conviction that Artificial Intelligence must be developed with purpose, ethics, and humanity at its core. I envision a future where AI is not just powerful, but principled — a transformative force for social good, global equity, and sustainable progress.',
    p2: "I believe in creating inclusive, bilingual technologies that bridge cultures and empower individuals across borders. Through research, innovation, and collaboration, I strive to unlock AI's metaphysical and practical dimensions to elevate humanity's potential.",
    values: [
      { title: 'Human-centered AI', desc: 'Ethical and human-centered AI development.' },
      { title: 'Sustainable tech', desc: 'Climate responsibility and sustainable technology.' },
      { title: 'Philosophical depth', desc: 'Commitment to philosophical depth in technological advancement.' },
    ],
    researchTitle: 'Ongoing research',
    research:
      'A personal academic paper exploring the essence of Artificial Intelligence, its philosophical and ethical implications, and how AI can transform social development and exoplanetary research.',
    membershipsTitle: 'Memberships & affiliations',
    memberships: [
      'Member of the American Physical Society (April 2025 – March 2026).',
      'Member of AI 2030, contributing to the future of AI development.',
    ],
  },
  achievements: {
    eyebrow: 'Recognition',
    title: 'Achievements',
    items: [
      { medal: '🥇', place: 'First Place', event: 'Rally Nacional de Innovación', year: '2025', note: 'with EchoNic' },
      { medal: '🥇', place: 'First Place', event: 'Rally Nacional', year: '2024', note: 'with EcoNic' },
      { medal: '🥇', place: 'First Place', event: 'Innovation UNI', year: '2024', note: '' },
      { medal: '🥉', place: 'Third Place', event: 'Rally Latinoamericano', year: '2024', note: '' },
      { medal: '🥈', place: 'Second Place', event: 'Feria de Ciencia y Tecnología', year: '2023', note: '' },
    ],
  },
  skills: {
    eyebrow: 'What I do',
    title: 'Services & skills',
    servicesTitle: 'Services',
    services: [
      { title: 'Full Stack Web Development', icon: 'code' },
      { title: 'Enterprise Automation', icon: 'bolt' },
      { title: 'Chatbot Development', icon: 'chat' },
      { title: 'AI/ML Model Creation', icon: 'brain' },
    ],
    softTitle: 'Soft skills',
    soft: [
      'Problem solving and adaptability in high-pressure environments',
      'Creative thinking applied to innovation and research',
      'Critical thinking and ethical analysis',
      'English–Spanish bilingual',
      'Self-motivation, teamwork, and leadership',
    ],
    stackTitle: 'Tech stack',
  },
  contact: {
    eyebrow: 'Contact',
    title: "Let's build something meaningful",
    desc: 'Have a project, a research idea, or an opportunity in mind? My inbox is always open.',
    email: 'Email',
  },
  footer: 'All rights reserved.',
};

type Dict = typeof en;

const es: Dict = {
  meta: {
    title: 'Elmer Urbina — Desarrollador de IA e Ingeniero Backend',
    description:
      'Elmer Urbina: programador, investigador y entusiasta de la IA con enfoque en aprendizaje automático, ciencia de datos, ingeniería backend e innovación responsable.',
  },
  nav: {
    projects: 'Proyectos',
    about: 'Visión',
    achievements: 'Logros',
    skills: 'Habilidades',
    contact: 'Contacto',
  },
  hero: {
    greeting: 'Hola, soy Elmer Urbina',
    titleA: 'Impulsando el futuro con',
    rotating: ['IA', 'Machine Learning', 'Ciencia de Datos', 'Sistemas Backend'],
    lead:
      'Programador apasionado, investigador y entusiasta de la IA con enfoque en aprendizaje automático, ciencia de datos e innovación responsable.',
    sub:
      'Actualmente exploro la esencia de la IA, sus implicaciones éticas y cómo puede transformar nuestro futuro, mientras preparo un artículo académico sobre sus dimensiones metafísicas y prácticas.',
    ctaProjects: 'Ver mi trabajo',
    ctaContact: 'Hablemos',
    stats: [
      { value: '5', label: 'Premios de innovación' },
      { value: '5+', label: 'Proyectos entregados' },
      { value: '2', label: 'Idiomas' },
    ],
  },
  featured: {
    eyebrow: 'Proyecto destacado',
    title: 'HatoMaster',
    tagline: 'Software de gestión ganadera — su hato en orden, aun sin señal.',
    desc:
      'Una plataforma SaaS hecha para ganaderos nicaragüenses. Reemplaza cuadernos y carnets por un registro digital que acompaña a cada animal desde el nacimiento hasta la venta, y sigue funcionando en el potrero sin internet, sincronizando solo al recuperar la conexión.',
    rolesLabel: 'Mi rol',
    roles: ['Líder del proyecto', 'Desarrollador Backend'],
    contributions: [
      'Lideré al equipo de principio a fin: dirección de producto, planificación y validación en campo con ganaderos.',
      'Diseñé y construí el backend: modelo de datos, lógica de negocio, arquitectura multi-finca y permisos por rol.',
      'Construí el flujo de sincronización offline-first para que los registros guardados en el teléfono suban solos al volver la señal.',
      'Entregué los módulos de costos, contabilidad, flujo de caja y análisis que apoyan las decisiones del ganadero.',
    ],
    modulesLabel: 'Módulos clave',
    modules: [
      'Inventario inteligente por lotes',
      'Salud y alertas de vacunación',
      'Producción de leche',
      'Ciclos reproductivos',
      'Costos operativos y contabilidad',
      'Múltiples fincas',
      'Empleados y roles',
      'Compra-venta de ganado',
    ],
    highlights: [
      { value: '8', label: 'Módulos principales' },
      { value: '100%', label: 'Funciona sin señal' },
      { value: 'IA', label: 'Asistente integrado' },
    ],
    visit: 'Visitar hatomaster.online',
  },
  projects: {
    eyebrow: 'Portafolio',
    title: 'Más proyectos',
    items: [
      {
        title: 'Freud IA',
        desc: 'Asistente impulsado por IA para la salud mental, que utiliza agentes de IA para gestionar diferentes problemas psicológicos y ofrecer apoyo personalizado.',
        image: projectImages.freudia,
        tags: ['Agentes IA', 'NLP', 'Salud'],
      },
      {
        title: 'SignBridge',
        desc: 'Proyecto de visión por computadora que permite la comunicación mediante la Lengua de Señas Americana (ASL). Transcribe el habla a señas e interpreta señas a texto en tiempo real.',
        image: projectImages.signbridge,
        tags: ['Visión por computadora', 'OpenCV', 'Accesibilidad'],
      },
      {
        title: 'StockFlow',
        desc: 'Herramienta para análisis de inventario en tiempo real y gestión de existencias, desarrollada colaborativamente con un equipo.',
        image: projectImages.stockflow,
        tags: ['Full Stack', 'Analítica', 'Trabajo en equipo'],
      },
      {
        title: 'Proyecto de Análisis de Datos',
        desc: 'Proyecto de código abierto para análisis estadístico, que proporciona herramientas para resolver problemas estadísticos específicos.',
        image: projectImages.dataanalysis,
        tags: ['Código abierto', 'Estadística', 'Python'],
      },
    ],
  },
  about: {
    eyebrow: 'Valores y Visión',
    title: 'Tecnología con propósito',
    p1: 'Mi trabajo se basa en la convicción de que la Inteligencia Artificial debe ser desarrollada con propósito, ética y humanidad en su esencia. Visualizo un futuro en el que la IA no solo sea poderosa, sino también con principios: una fuerza transformadora para el bien social, la equidad global y el progreso sostenible.',
    p2: 'Creo en la creación de tecnologías inclusivas y bilingües que conecten culturas y empoderen a las personas más allá de las fronteras. A través de la investigación, la innovación y la colaboración, busco desbloquear las dimensiones metafísicas y prácticas de la IA para elevar el potencial de la humanidad.',
    values: [
      { title: 'IA centrada en las personas', desc: 'Desarrollo de inteligencia artificial ético y en pro de la humanidad.' },
      { title: 'Tecnología sostenible', desc: 'Responsabilidad climática y tecnología sostenible.' },
      { title: 'Profundidad filosófica', desc: 'Compromiso con la profundidad filosófica en el avance tecnológico.' },
    ],
    researchTitle: 'Investigación en curso',
    research:
      'Un artículo académico personal que explora la esencia de la Inteligencia Artificial, sus implicaciones filosóficas y éticas, y cómo la IA puede transformar el desarrollo social y la investigación exoplanetaria.',
    membershipsTitle: 'Membresías y afiliaciones',
    memberships: [
      'Miembro de la Sociedad Americana de Física (abril 2025 – marzo 2026).',
      'Miembro de AI 2030, contribuyendo al futuro del desarrollo de IA.',
    ],
  },
  achievements: {
    eyebrow: 'Reconocimientos',
    title: 'Logros',
    items: [
      { medal: '🥇', place: 'Primer Lugar', event: 'Rally Nacional de Innovación', year: '2025', note: 'con EchoNic' },
      { medal: '🥇', place: 'Primer Lugar', event: 'Rally Nacional', year: '2024', note: 'con EcoNic' },
      { medal: '🥇', place: 'Primer Lugar', event: 'Innovación UNI', year: '2024', note: '' },
      { medal: '🥉', place: 'Tercer Lugar', event: 'Rally Latinoamericano', year: '2024', note: '' },
      { medal: '🥈', place: 'Segundo Lugar', event: 'Feria de Ciencia y Tecnología', year: '2023', note: '' },
    ],
  },
  skills: {
    eyebrow: 'Lo que hago',
    title: 'Servicios y habilidades',
    servicesTitle: 'Servicios',
    services: [
      { title: 'Desarrollo Web Full Stack', icon: 'code' },
      { title: 'Automatización Empresarial', icon: 'bolt' },
      { title: 'Desarrollo de Chatbots', icon: 'chat' },
      { title: 'Creación de Modelos de IA/ML', icon: 'brain' },
    ],
    softTitle: 'Habilidades blandas',
    soft: [
      'Resolución de problemas y adaptabilidad en entornos de alta presión',
      'Pensamiento creativo aplicado a la innovación y la investigación',
      'Pensamiento crítico y análisis ético',
      'Bilingüe en inglés y español',
      'Automotivación, trabajo en equipo y liderazgo',
    ],
    stackTitle: 'Tecnologías',
  },
  contact: {
    eyebrow: 'Contacto',
    title: 'Construyamos algo significativo',
    desc: '¿Tiene un proyecto, una idea de investigación o una oportunidad en mente? Mi bandeja de entrada siempre está abierta.',
    email: 'Correo',
  },
  footer: 'Todos los derechos reservados.',
};

export const t: Record<Lang, Dict> = { en, es };
