import type { Localized, Text } from '../lib/i18n';

/**
 * Projects shown on the home page and on /projects/<slug>.
 *
 * Images come from src/assets/images/projects/<slug>/ automatically (sorted by
 * file name). `extraImages` pulls photos from other folders, and `placeholders`
 * lists photos that are still missing — each one renders as a clearly labelled
 * empty frame until a matching photo is added.
 *
 * Only facts you have confirmed belong here: leave `stack`, `role` or `status`
 * out rather than guessing.
 */
export type Project = {
  slug: string;
  name: string;
  number: string;
  category: Localized;
  tagline: Localized;
  summary: Localized;
  overview: Localized[];
  role?: Localized;
  status?: { label: Localized; tone: 'live' | 'progress' | 'launch' | 'neutral' };
  url?: string;
  stack?: string[];
  highlights?: { title: Localized; text: Localized }[];
  features?: { title: Localized; items: Localized[] };
  /** Captions keyed by image file name (without extension). */
  captions?: Record<string, Localized>;
  extraImages?: { folder: string; prefix?: string; caption?: Localized }[];
  placeholders?: Localized[];
  /** How the images are framed: browser window, phone, desktop app window, plain. */
  frame: 'browser' | 'phone' | 'window' | 'plain' | 'photo';
  accent: 'green' | 'blue' | 'purple' | 'gold';
  featured?: boolean;
};

const L = (en: string, es: string): Localized => ({ en, es });

export const projects: Project[] = [
  {
    slug: 'hatomaster',
    name: 'HatoMaster',
    number: '01',
    featured: true,
    accent: 'green',
    frame: 'browser',
    category: L(
      'Technology Entrepreneurship · SaaS · AgTech · Artificial Intelligence',
      'Emprendimiento tecnológico · SaaS · AgTech · Inteligencia Artificial',
    ),
    tagline: L(
      'Modernizing livestock farm management through technology.',
      'Modernizando la gestión de fincas ganaderas con tecnología.',
    ),
    summary: L(
      'A digital platform for livestock producers: cattle, reproduction, health, production, inventory, costs and accounting in one place — designed for farms with limited connectivity.',
      'Una plataforma digital para productores ganaderos: ganado, reproducción, salud, producción, inventario, costos y contabilidad en un solo lugar, diseñada para fincas con conectividad limitada.',
    ),
    overview: [
      L(
        'HatoMaster is a digital platform designed to modernize livestock farm management through technology. It provides tools for managing cattle, reproduction, health, production, inventory, costs, accounting and other operational activities.',
        'HatoMaster es una plataforma digital diseñada para modernizar la gestión de fincas ganaderas a través de la tecnología. Ofrece herramientas para gestionar el ganado, la reproducción, la salud, la producción, el inventario, los costos, la contabilidad y otras actividades operativas.',
      ),
      L(
        'The platform is built around the real challenges livestock producers face, including limited connectivity in the field and the need to centralize information that usually lives in paper notebooks.',
        'La plataforma responde a los retos reales de los productores ganaderos, como la conectividad limitada en el campo y la necesidad de centralizar información que normalmente vive en cuadernos de papel.',
      ),
      L(
        'This is a real entrepreneurial initiative, not an academic exercise. I initiated and lead the project, coordinating a multidisciplinary team of seven people across development, planning, marketing, design and business — combining technical development with product management, team leadership and business strategy.',
        'Es una iniciativa emprendedora real, no un ejercicio académico. Inicié y lidero el proyecto, coordinando un equipo multidisciplinario de siete personas en desarrollo, planificación, marketing, diseño y negocio, combinando el desarrollo técnico con la gestión de producto, el liderazgo de equipos y la estrategia de negocio.',
      ),
    ],
    role: L('Founder, Project Leader & Developer', 'Fundador, Líder del Proyecto y Desarrollador'),
    status: { label: L('Market launch · January 2027', 'Lanzamiento al mercado · enero 2027'), tone: 'launch' },
    url: 'https://hatomaster.online',
    highlights: [
      {
        title: L('Team of 7', 'Equipo de 7'),
        text: L(
          'Initiated the project and coordinate a multidisciplinary team across development, planning, marketing, design and business.',
          'Inicié el proyecto y coordino un equipo multidisciplinario de desarrollo, planificación, marketing, diseño y negocio.',
        ),
      },
      {
        title: L('Scrum Master', 'Scrum Master'),
        text: L(
          'Coordinate development activities, sprints and overall project progress.',
          'Coordino las actividades de desarrollo, los sprints y el avance general del proyecto.',
        ),
      },
      {
        title: L('Built for the field', 'Hecho para el campo'),
        text: L(
          'Designed for farms with limited connectivity and decentralized information.',
          'Diseñado para fincas con conectividad limitada e información dispersa.',
        ),
      },
      {
        title: L('Brissa AI assistant', 'Asistente IA Brissa'),
        text: L(
          'Producers can ask questions about their herd in their own words.',
          'Los productores pueden preguntar sobre su hato en sus propias palabras.',
        ),
      },
    ],
    features: {
      title: L('Platform modules', 'Módulos de la plataforma'),
      items: [
        L('Cattle inventory & animal records', 'Inventario de ganado y ficha por animal'),
        L('Health cases & treatments', 'Casos de salud y tratamientos'),
        L('Reproduction', 'Reproducción'),
        L('Milk production', 'Producción de leche'),
        L('Feeding & stock', 'Alimentación y bodega'),
        L('Costs & accounting', 'Costos y contabilidad'),
        L('Analytics & trends', 'Análisis y tendencias'),
        L('Multi-farm & employees', 'Múltiples fincas y empleados'),
      ],
    },
    captions: {
      'animal-profile': L('Animal profile with quick actions and Brissa', 'Ficha del animal con acciones rápidas y Brissa'),
      'milk-production': L('Milk production history', 'Historial de producción de leche'),
      'accounting-income-statement': L('Accounting — income statement', 'Contabilidad — estado de resultados'),
      'analytics-trends': L('Analytics — 12-month trends', 'Análisis — tendencias de 12 meses'),
      'feeding-management': L('Feeding management', 'Gestión de alimentación'),
      'health-case': L('Health case and treatment tracking', 'Seguimiento de casos de salud y tratamientos'),
    },
    extraImages: [
      {
        folder: 'competitions/hackathon-nicaragua',
        prefix: '2026',
        caption: L('HatoMaster team at Hackathon Nicaragua 2026', 'Equipo HatoMaster en Hackathon Nicaragua 2026'),
      },
    ],
    placeholders: [
      L('Mobile app screenshots', 'Capturas de la app móvil'),
      L('Branding & product photography', 'Marca y fotografía de producto'),
    ],
  },
  {
    slug: 'codetree',
    name: 'CodeTree',
    number: '02',
    accent: 'green',
    frame: 'browser',
    category: L('Software Company · Full Stack Development · Infrastructure', 'Empresa de software · Desarrollo full stack · Infraestructura'),
    tagline: L('Your problems, solved with software.', 'Tus problemas, resueltos con software.'),
    summary: L(
      'The software company I cofounded. It builds custom software, web apps and mobile apps for businesses, and I work on it full stack: backend, frontend and infrastructure.',
      'La empresa de software que cofundé. Desarrolla software a medida, aplicaciones web y móviles para negocios, y en ella trabajo full stack: backend, frontend e infraestructura.',
    ),
    overview: [
      L(
        'CodeTree is a software company that turns business problems into working software: custom systems, web apps and mobile apps.',
        'CodeTree es una empresa de software que convierte los problemas de un negocio en software que funciona: sistemas a medida, aplicaciones web y móviles.',
      ),
      L(
        'As cofounder and full stack developer I work across the whole product: the backend, the frontend and the infrastructure it runs on.',
        'Como cofundador y desarrollador full stack trabajo en todo el producto: el backend, el frontend y la infraestructura sobre la que funciona.',
      ),
      L(
        'Its portfolio includes Sabores del Cielo, an active client with its system in production, and Karinov, now in development.',
        'Su portafolio incluye Sabores del Cielo, un cliente activo con su sistema en producción, y Karinov, actualmente en desarrollo.',
      ),
    ],
    role: L('Cofounder & Full Stack Developer', 'Cofundador y Desarrollador Full Stack'),
    url: 'https://codetreecompany.com',
    highlights: [
      {
        title: L('Backend', 'Backend'),
        text: L('Business logic, APIs and databases behind each product.', 'Lógica de negocio, APIs y bases de datos detrás de cada producto.'),
      },
      {
        title: L('Frontend', 'Frontend'),
        text: L('The web and mobile interfaces people use every day.', 'Las interfaces web y móviles que la gente usa a diario.'),
      },
      {
        title: L('Infrastructure', 'Infraestructura'),
        text: L('Servers, deployment and keeping systems running.', 'Servidores, despliegue y mantener los sistemas funcionando.'),
      },
      {
        title: L('Cofounder', 'Cofundador'),
        text: L('Building the company itself, as well as its software.', 'Construyendo la empresa, además de su software.'),
      },
    ],
    features: {
      title: L('What CodeTree offers', 'Lo que ofrece CodeTree'),
      items: [
        L('Custom software development', 'Desarrollo de software a medida'),
        L('Automation & AI', 'Automatización e IA'),
        L('Data analysis', 'Análisis de datos'),
        L('SaaS solutions', 'Soluciones SaaS'),
        L('Internet of Things (IoT)', 'Internet de las cosas (IoT)'),
        L('Cybersecurity', 'Ciberseguridad'),
      ],
    },
    captions: {
      '01-home': L('Homepage', 'Página de inicio'),
      '02-services': L('Services', 'Servicios'),
      '03-process': L('Six-step work process', 'Metodología de trabajo en seis pasos'),
      '04-mission': L('Mission', 'Misión'),
      '05-values': L('Company values', 'Valores de la empresa'),
      '06-service-explorer': L('Service explorer', 'Explorador de servicios'),
      '07-methodology': L('How the team delivers', 'Cómo entrega el equipo'),
      '08-sabores-del-cielo': L('Portfolio: Sabores del Cielo, active client', 'Portafolio: Sabores del Cielo, cliente activo'),
      '09-karinov': L('Portfolio: Karinov, in development', 'Portafolio: Karinov, en desarrollo'),
    },
  },
  {
    slug: 'karinov',
    name: 'Karinov',
    number: '03',
    accent: 'purple',
    frame: 'phone',
    category: L(
      'Mobile Development · Business Management · Multisector Technology',
      'Desarrollo móvil · Gestión de negocios · Tecnología multisector',
    ),
    tagline: L(
      'Appointment scheduling for businesses across industries.',
      'Agendamiento de citas para negocios de cualquier sector.',
    ),
    summary: L(
      'A mobile app that simplifies appointment scheduling and management, connecting businesses and customers through an accessible, organized booking experience.',
      'Una app móvil que simplifica el agendamiento y la gestión de citas, conectando negocios y clientes con una experiencia de reserva accesible y organizada.',
    ),
    overview: [
      L(
        'Karinov is a mobile application currently under development, designed to simplify appointment scheduling and management for businesses across multiple industries.',
        'Karinov es una aplicación móvil en desarrollo, diseñada para simplificar el agendamiento y la gestión de citas para negocios de múltiples industrias.',
      ),
      L(
        'The platform aims to connect businesses and customers through an accessible and organized scheduling experience — from configuring services, prices and opening hours to tracking business statistics and staff commissions.',
        'La plataforma busca conectar negocios y clientes mediante una experiencia de agendamiento accesible y organizada: desde configurar servicios, precios y horarios hasta seguir las estadísticas del negocio y las comisiones del personal.',
      ),
    ],
    role: L('Project Developer & Technical Lead', 'Desarrollador del Proyecto y Líder Técnico'),
    status: { label: L('In development', 'En desarrollo'), tone: 'progress' },
    features: {
      title: L('Built for', 'Pensado para'),
      items: [
        L('Barbershops', 'Barberías'),
        L('Beauty salons', 'Salones de belleza'),
        L('Nail studios', 'Estudios de uñas'),
        L('Personal care businesses', 'Negocios de cuidado personal'),
        L('Professional services', 'Servicios profesionales'),
        L('Other appointment-based businesses', 'Otros negocios basados en citas'),
      ],
    },
    captions: {
      '01-onboarding': L('Onboarding — customer or business', 'Bienvenida — cliente o negocio'),
      '02-services-pricing': L('Services & prices', 'Servicios y precios'),
      '03-new-service': L('Creating a service', 'Creación de un servicio'),
      '04-edit-service': L('Editing a service', 'Edición de un servicio'),
      '05-business-hours': L('Opening hours', 'Horarios de atención'),
      '06-public-profile': L('Public business profile', 'Perfil público del negocio'),
      '07-business-statistics': L('Business statistics', 'Estadísticas del negocio'),
      '08-commissions': L('Staff commissions', 'Comisiones del personal'),
      '09-service-categories': L('Service categories', 'Categorías de servicios'),
    },
    placeholders: [L('Branding & visual identity', 'Marca e identidad visual')],
  },
  {
    slug: 'negocio-plus',
    name: 'Negocio+',
    number: '04',
    accent: 'blue',
    frame: 'window',
    category: L('Desktop Development · ERP · Business Management', 'Desarrollo de escritorio · ERP · Gestión empresarial'),
    tagline: L('The whole business in one desktop system.', 'Todo el negocio en un solo sistema de escritorio.'),
    summary: L(
      'A desktop ERP built with C# that runs a shop end to end: sales, invoices, inventory, purchase orders, customer credit, payroll and accounting, with roles and an audit log.',
      'Un ERP de escritorio construido con C# que administra un negocio de principio a fin: ventas, facturas, inventario, pedidos, créditos de clientes, planilla y contabilidad, con roles y auditoría.',
    ),
    overview: [
      L(
        'Negocio+ is a CodeTree desktop ERP, developed with C#, that brings the daily work of a commercial business into one system.',
        'Negocio+ es un ERP de escritorio de CodeTree, desarrollado con C#, que reúne el trabajo diario de un negocio comercial en un solo sistema.',
      ),
      L(
        'A sale updates stock, invoices and customer balances. Operating costs and approved payroll flow into the income statement, so the owner can see the estimated profit for any period.',
        'Cada venta actualiza existencias, facturas y saldos de clientes. Los costos operativos y la planilla aprobada pasan al estado de resultados, y así el propietario ve la utilidad estimada de cualquier período.',
      ),
      L(
        'Each business chooses where its data lives: on its own computer, with Docker and PostgreSQL, or in an optional CodeTree cloud with a separate database per business.',
        'Cada negocio elige dónde guardar sus datos: en su propia computadora, con Docker y PostgreSQL, o en una nube opcional de CodeTree con una base de datos separada por negocio.',
      ),
    ],
    role: L('Software Developer', 'Desarrollador de Software'),
    stack: ['C#', 'PostgreSQL', 'Docker', 'Desktop'],
    highlights: [
      {
        title: L('Payroll for Nicaragua', 'Planilla para Nicaragua'),
        text: L('Generates each pay period with INSS, IR and INATEC, plus payslips and a PDF.', 'Genera cada período con INSS, IR e INATEC, además de colillas de pago y PDF.'),
      },
      {
        title: L('Accounting built in', 'Contabilidad integrada'),
        text: L('Income statement, balance, journal, sales by product and cash flow.', 'Estado de resultados, balance, libro diario, ventas por producto y flujo de caja.'),
      },
      {
        title: L('Roles and audit log', 'Roles y auditoría'),
        text: L('Custom permissions per role, and a record of who changed what and when.', 'Permisos a la medida de cada rol y un registro de quién cambió qué y cuándo.'),
      },
      {
        title: L('Automatic backups', 'Respaldos automáticos'),
        text: L('Local or cloud data, backed up on a schedule and ready to restore.', 'Datos locales o en la nube, con respaldos programados y listos para restaurar.'),
      },
    ],
    features: {
      title: L('Main functionality', 'Funcionalidad principal'),
      items: [
        L('Point of sale by barcode or name', 'Punto de venta por código de barras o nombre'),
        L('Cash and credit sales', 'Ventas de contado y a crédito'),
        L('Printable invoices', 'Facturas para imprimir'),
        L('Quotes that convert into sales', 'Proformas que se convierten en ventas'),
        L('Inventory with low-stock and expiry alerts', 'Inventario con alertas de existencias y vencimiento'),
        L('Purchase orders and suppliers', 'Pedidos y proveedores'),
        L('Customers and pending balances', 'Clientes y saldos pendientes'),
        L('Operating and monthly costs', 'Costos operativos y mensuales'),
        L('Employees and payroll', 'Empleados y planilla'),
        L('Accounting and sales charts', 'Contabilidad y gráficos de ventas'),
        L('Users, roles and permissions', 'Usuarios, roles y permisos'),
        L('Custom name, logo and invoice text', 'Nombre, logo y textos de factura propios'),
      ],
    },
    captions: {
      '01-dashboard': L('Dashboard: sales, receivables and stock alerts', 'Inicio: ventas, cuentas por cobrar y alertas de existencias'),
      '02-sales': L('Point of sale with discounts and VAT', 'Punto de venta con descuentos e IVA'),
      '03-inventory': L('Inventory with stock, costs and expiry dates', 'Inventario con existencias, costos y vencimientos'),
      '04-accounting': L('Accounting: income statement', 'Contabilidad: estado de resultados'),
      '05-charts': L('Sales charts', 'Gráficos de ventas'),
      '06-payroll': L('Payroll with INSS, IR and INATEC', 'Planilla con INSS, IR e INATEC'),
      '07-invoices': L('Invoices and pending credits', 'Facturas y créditos pendientes'),
      '08-quotes': L('Quotes that convert into sales', 'Proformas que se convierten en ventas'),
      '09-purchase-orders': L('Purchase orders and suppliers', 'Pedidos y proveedores'),
      '10-customers': L('Customers and their balances', 'Clientes y sus saldos'),
      '11-costs': L('Business costs', 'Costos del negocio'),
      '12-employees': L('Employee records', 'Expediente de empleados'),
      '13-users': L('User accounts', 'Cuentas de usuario'),
      '14-roles': L('Custom roles and permissions', 'Roles y permisos personalizados'),
      '15-audit-log': L('Audit log with before and after values', 'Auditoría con valores de antes y después'),
      '16-business-settings': L('Business identity, invoices and payroll settings', 'Identidad del negocio, facturas y planilla'),
      '17-login': L('Sign-in screen', 'Inicio de sesión'),
    },
  },
  {
    slug: 'data-analysis',
    name: 'Data Analysis Project',
    number: '05',
    accent: 'gold',
    frame: 'browser',
    category: L('Open Source · Statistical Analysis · Data Science', 'Código abierto · Análisis estadístico · Ciencia de datos'),
    tagline: L('Making statistical analysis more accessible.', 'Haciendo el análisis estadístico más accesible.'),
    summary: L(
      'An open-source project with computational tools to solve specific statistical problems through reusable, practical implementations.',
      'Un proyecto de código abierto con herramientas computacionales para resolver problemas estadísticos específicos mediante implementaciones prácticas y reutilizables.',
    ),
    overview: [
      L(
        'An open-source project focused on statistical analysis, providing computational tools to address specific statistical problems.',
        'Un proyecto de código abierto enfocado en el análisis estadístico, que ofrece herramientas computacionales para resolver problemas estadísticos específicos.',
      ),
      L(
        'The objective is to make statistical analysis more accessible through reusable tools and practical implementations.',
        'El objetivo es hacer el análisis estadístico más accesible mediante herramientas reutilizables e implementaciones prácticas.',
      ),
    ],
    status: { label: L('Open source', 'Código abierto'), tone: 'neutral' },
    captions: { interface: L('Project interface', 'Interfaz del proyecto') },
    placeholders: [],
  },
  {
    slug: 'signbridge',
    name: 'SignBridge',
    number: '06',
    accent: 'purple',
    frame: 'photo',
    category: L('Computer Vision · Artificial Intelligence · Accessibility', 'Visión por computadora · Inteligencia Artificial · Accesibilidad'),
    tagline: L('Reducing communication barriers with ASL.', 'Reduciendo barreras de comunicación con ASL.'),
    summary: L(
      'A computer vision project that enables real-time interaction between spoken language and American Sign Language (ASL).',
      'Un proyecto de visión por computadora que permite la interacción en tiempo real entre el lenguaje hablado y la Lengua de Señas Americana (ASL).',
    ),
    overview: [
      L(
        'SignBridge is a computer vision project designed to facilitate communication through American Sign Language (ASL).',
        'SignBridge es un proyecto de visión por computadora diseñado para facilitar la comunicación mediante la Lengua de Señas Americana (ASL).',
      ),
      L(
        'Its objective is to reduce communication barriers by enabling real-time interaction between spoken language and sign language.',
        'Su objetivo es reducir las barreras de comunicación permitiendo la interacción en tiempo real entre el lenguaje hablado y la lengua de señas.',
      ),
    ],
    features: {
      title: L('Core capabilities', 'Capacidades principales'),
      items: [
        L('Speech-to-sign translation', 'Traducción de voz a señas'),
        L('Sign language interpretation into text', 'Interpretación de señas a texto'),
        L('Real-time computer vision processing', 'Procesamiento de visión por computadora en tiempo real'),
        L('Accessibility-oriented interaction', 'Interacción orientada a la accesibilidad'),
      ],
    },
    captions: {
      '01-live-demo': L('Live demo — real-time hand tracking and speech recognition', 'Demostración en vivo — seguimiento de manos y reconocimiento de voz en tiempo real'),
      '02-demo-presentation': L('Presenting SignBridge with a live sign-language demonstration', 'Presentación de SignBridge con demostración de lengua de señas en vivo'),
    },
    placeholders: [],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

export type { Text };
