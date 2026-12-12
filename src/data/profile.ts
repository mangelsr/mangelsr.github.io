export interface LocalizedText {
  en: string;
  es: string;
}

export type RoleCategory = 'fullstack' | 'frontend' | 'backend';

export type CertificationCategory = 'web' | 'management' | 'gamedev';

export interface RoleEntry {
  title: LocalizedText;
  category: RoleCategory;
  period: LocalizedText;
  duration?: LocalizedText;
  location?: string;
  highlights: {
    en: string[];
    es: string[];
  };
  tags: string[];
}

export interface CompanyExperience {
  company: string;
  shortName?: string;
  totalDuration?: LocalizedText;
  roles: RoleEntry[];
}

export interface EducationEntry {
  institution: string;
  degree: LocalizedText;
  period: LocalizedText;
  highlight?: LocalizedText;
}

export interface SkillGroup {
  category: LocalizedText;
  items: { name: string; featured?: boolean }[];
}

export interface CertificationEntry extends LocalizedText {
  category: CertificationCategory;
}

export interface Profile {
  name: string;
  initials: string;
  seoTitle: LocalizedText;
  headline: LocalizedText;
  tagline: LocalizedText;
  location: string;
  availability: LocalizedText;
  email: string;
  website: string;
  linkedin: string;
  github: string;
  summary: LocalizedText;
  stats: { value: string; label: LocalizedText }[];
  topSkills: string[];
  skillGroups: SkillGroup[];
  experience: CompanyExperience[];
  education: EducationEntry[];
  certifications: CertificationEntry[];
  interests: { en: string[]; es: string[] };
}

export const profile: Profile = {
  name: 'Miguel Sanchez',
  initials: 'MS',
  seoTitle: {
    en: 'Miguel Sanchez — Senior Software Engineer & Fullstack Developer',
    es: 'Miguel Sanchez — Senior Software Engineer y Desarrollador Fullstack',
  },
  headline: {
    en: 'Fullstack Developer @ SoFi Tech Solutions | NextJS | FastAPI',
    es: 'Desarrollador Fullstack @ SoFi Tech Solutions | NextJS | FastAPI',
  },
  tagline: {
    en: 'Senior Software Engineer crafting resilient web platforms, scalable APIs, and cross-platform mobile experiences.',
    es: 'Senior Software Engineer construyendo plataformas web resilientes, APIs escalables y experiencias móviles multiplataforma.',
  },
  location: 'Guayaquil, Guayas, Ecuador',
  availability: {
    en: 'Senior Software Engineer · 9+ years building software',
    es: 'Senior Software Engineer · +9 años desarrollando software',
  },
  email: 'mangelsr25@gmail.com',
  website: 'https://mangelsr.dev/',
  linkedin: 'https://www.linkedin.com/in/mangelsr25',
  github: 'https://github.com/mangelsr',
  summary: {
    en: 'My career objective is to develop my skills as a software developer, focusing in frontend area, I like to face new challenges and I consider me as passionate of new technologies and an open-source enthusiast.',
    es: 'Mi objetivo profesional es seguir desarrollando mis habilidades como desarrollador de software, con foco en el área frontend; me gusta enfrentar nuevos retos y me considero un apasionado por las nuevas tecnologías y entusiasta del código abierto.',
  },
  stats: [
    {
      value: '2017–Present',
      label: { en: 'Engineering Trajectory', es: 'Trayectoria Profesional' },
    },
    {
      value: 'Next.js · FastAPI',
      label: { en: 'Core Stack Today', es: 'Stack Principal Actual' },
    },
    {
      value: "Master's (UNIR)",
      label: { en: 'Tech Project Management', es: 'Gestión de Proyectos Tech' },
    },
  ],
  topSkills: ['TypeScript', 'Auth0', 'FastAPI'],
  skillGroups: [
    {
      category: { en: 'Frontend & Mobile', es: 'Frontend y Móvil' },
      items: [
        { name: 'TypeScript', featured: true },
        { name: 'Next.js', featured: true },
        { name: 'React' },
        { name: 'Angular' },
        { name: 'JavaScript' },
        { name: 'Redux.js' },
        { name: 'Flutter' },
        { name: 'Bloc' },
        { name: 'Electron' },
        { name: 'HTML5 / CSS3' },
      ],
    },
    {
      category: { en: 'Backend & Architecture', es: 'Backend y Arquitectura' },
      items: [
        { name: 'FastAPI', featured: true },
        { name: 'Python (Django, Flask)' },
        { name: 'ASP.NET Core / C#' },
        { name: 'PHP (Symfony 2 & 4)' },
        { name: 'Scala (Lagom)' },
        { name: 'WebSockets' },
        { name: 'RabbitMQ' },
      ],
    },
    {
      category: { en: 'Cloud, Auth & Data', es: 'Cloud, Auth y Datos' },
      items: [
        { name: 'Auth0', featured: true },
        { name: 'AWS (Lambda, EC2, RDS)' },
        { name: 'PostgreSQL' },
        { name: 'MySQL / SQL' },
        { name: 'Git' },
        { name: 'Linux' },
      ],
    },
  ],
  experience: [
    {
      company: 'SoFi Tech Solutions',
      roles: [
        {
          title: { en: 'Senior Software Engineer', es: 'Senior Software Engineer' },
          category: 'fullstack',
          period: { en: 'May 2026 - Present', es: 'Mayo 2026 - Actualidad' },
          location: 'Guayaquil',
          highlights: {
            en: [
              'Architect and deliver fullstack web features using Next.js, TypeScript, and FastAPI, bridging type-safe interfaces with high-performance Python APIs.',
              'Implement secure authentication and access-control workflows powered by Auth0.',
            ],
            es: [
              'Diseño y desarrollo funcionalidades fullstack con Next.js, TypeScript y FastAPI, conectando interfaces tipadas con APIs en Python de alto rendimiento.',
              'Implemento flujos seguros de autenticación y control de acceso mediante Auth0.',
            ],
          },
          tags: ['Next.js', 'TypeScript', 'FastAPI', 'Auth0'],
        },
      ],
    },
    {
      company: 'Devsu',
      totalDuration: { en: '3 years 9 months', es: '3 años 9 meses' },
      roles: [
        {
          title: { en: 'Frontend Engineer', es: 'Frontend Engineer' },
          category: 'frontend',
          period: { en: 'March 2026 - May 2026', es: 'Marzo 2026 - Mayo 2026' },
          duration: { en: '3 months', es: '3 meses' },
          highlights: {
            en: [
              'Developed features for a banking-sector application built on an Angular microfrontend architecture.',
              'Integrated frontend modules with backend microservices for reliable data consumption and display.',
            ],
            es: [
              'Desarrollé funcionalidades para una aplicación del sector bancario basada en una arquitectura de microfrontends en Angular.',
              'Integré los módulos frontend con microservicios para el consumo y visualización confiable de datos.',
            ],
          },
          tags: ['Angular', 'Microfrontends', 'Microservices', 'TypeScript'],
        },
        {
          title: { en: 'Backend Engineer', es: 'Backend Engineer' },
          category: 'backend',
          period: { en: 'June 2023 - December 2025', es: 'Junio 2023 - Diciembre 2025' },
          duration: { en: '2 years 7 months', es: '2 años 7 meses' },
          location: 'Guayaquil',
          highlights: {
            en: [
              'Modernized legacy backend services through incremental upgrades of frameworks, runtimes, and dependencies, strengthening security posture and maintainability.',
              'Built and shipped end-to-end product capabilities combining Django backend services with Angular frontend modules.',
              'Re-engineered an internal Windows Forms desktop tool into a React web application, expanding accessibility and streamlining daily workflows.',
              'Scaled cloud workloads across AWS (Lambda, EC2, RDS) to improve service reliability, throughput, and operational resilience.',
              'Designed asynchronous messaging pipelines with RabbitMQ to decouple distributed system components.',
            ],
            es: [
              'Modernicé servicios backend heredados mediante actualizaciones progresivas de frameworks, librerías y lenguajes, reforzando la seguridad y mantenibilidad.',
              'Desarrollé y desplegué nuevas funcionalidades de producto combinando servicios en Django con módulos frontend en Angular.',
              'Migré una aplicación interna de Windows Forms a una plataforma web en React, mejorando la accesibilidad y los flujos de trabajo diarios.',
              'Escalé cargas de trabajo en AWS (Lambda, EC2 y RDS) para optimizar la disponibilidad, fiabilidad y rendimiento del sistema.',
              'Implementé arquitecturas de mensajería asíncrona con RabbitMQ para desacoplar componentes distribuidos.',
            ],
          },
          tags: ['Django', 'Angular', 'React', 'AWS', 'RabbitMQ'],
        },
        {
          title: { en: 'Flutter Engineer', es: 'Flutter Engineer' },
          category: 'frontend',
          period: { en: 'April 2022 - June 2023', es: 'Abril 2022 - Junio 2023' },
          duration: { en: '1 year 3 months', es: '1 año 3 meses' },
          location: 'Guayaquil',
          highlights: {
            en: [
              'Architected and built a cross-platform Flutter application for migration workflows, delivering smooth, responsive mobile interactions.',
              'Implemented real-time bidirectional synchronization with a local server over WebSockets.',
              'Structured predictable, scalable application state management using the BLoC pattern.',
              'Integrated native device hardware—including cameras, Wi-Fi, and audio peripherals—directly into core operational flows.',
              'Enforced clean, modular architecture and engineering standards to keep the codebase maintainable as features grew.',
            ],
            es: [
              'Diseñé y construí una aplicación multiplataforma en Flutter para proyectos de migración con una experiencia móvil fluida y responsiva.',
              'Implementé sincronización bidireccional en tiempo real con un servidor local mediante WebSockets.',
              'Estructuré la gestión de estado de forma predecible y escalable utilizando el patrón BLoC.',
              'Integré capacidades nativas de hardware —cámaras, Wi-Fi y dispositivos de audio— dentro de los flujos operativos de la aplicación.',
              'Mantuve una arquitectura modular y limpia bajo estándares de calidad para facilitar la evolución del código.',
            ],
          },
          tags: ['Flutter', 'Dart', 'Bloc', 'WebSockets', 'Hardware'],
        },
      ],
    },
    {
      company: 'Duodata',
      roles: [
        {
          title: { en: 'Full Stack Developer', es: 'Full Stack Developer' },
          category: 'fullstack',
          period: { en: 'March 2021 - April 2022', es: 'Marzo 2021 - Abril 2022' },
          duration: { en: '1 year 2 months', es: '1 año 2 meses' },
          location: 'Guayaquil, Guayas, Ecuador',
          highlights: {
            en: [
              'Diagnosed and resolved high-priority production incidents to protect uptime and business continuity.',
              'Built new web systems from the ground up using PHP and Python (Django, Flask) on the backend alongside React user interfaces.',
              'Designed, extended, and maintained core features across multiple business applications to improve usability and capability.',
              'Modeled and tuned relational databases in MySQL and PostgreSQL for faster queries and reliable data integrity.',
              'Delivered iterative releases in an Agile Linux environment using Git-based engineering workflows.',
            ],
            es: [
              'Diagnostiqué y resolví incidencias críticas en producción para garantizar la continuidad operativa y alta disponibilidad.',
              'Construí nuevos sistemas desde cero combinando PHP y Python (Django, Flask) en el backend con interfaces en React.',
              'Diseñé y evolucioné funcionalidades clave en múltiples aplicaciones para optimizar su usabilidad y alcance.',
              'Modelé y optimicé bases de datos relacionales en MySQL y PostgreSQL para mejorar tiempos de consulta e integridad de datos.',
              'Entregué iteraciones continuas en equipos ágiles bajo entornos Linux y flujos de trabajo con Git.',
            ],
          },
          tags: ['PHP', 'React', 'Django', 'Flask', 'MySQL', 'PostgreSQL'],
        },
      ],
    },
    {
      company: 'Escuela Superior Politécnica del Litoral',
      shortName: 'ESPOL',
      roles: [
        {
          title: { en: 'Full Stack Developer', es: 'Full Stack Developer' },
          category: 'fullstack',
          period: { en: 'April 2020 - March 2021', es: 'Abril 2020 - Marzo 2021' },
          duration: { en: '1 year', es: '1 año' },
          location: 'Guayaquil, Guayas, Ecuador',
          highlights: {
            en: [
              "Led the migration of ESPOL's academic control system from Symfony 2 to Symfony 4, modernizing the codebase and introducing advanced reporting.",
              'Built and deployed PC Control, a remote computer-lab administration platform powered by a React/Redux.js frontend and Scala Lagom microservices.',
              'Partnered with cross-functional teams to coordinate seamless production rollouts, performance tuning, and UX improvements.',
              'Managed PostgreSQL schemas and Linux deployments alongside disciplined PHP and JavaScript development practices.',
            ],
            es: [
              'Lideré la migración del sistema de control académico de Symfony 2 a Symfony 4, modernizando la base de código e incorporando reportes avanzados.',
              'Desarrollé y desplegué PC Control, una plataforma de administración remota de laboratorios con React y Redux.js en frontend y microservicios en Scala (Lagom).',
              'Colaboré con equipos multidisciplinarios para coordinar despliegues continuos, mejoras de rendimiento y experiencia de usuario.',
              'Administré esquemas en PostgreSQL y despliegues en Linux siguiendo buenas prácticas en PHP, JavaScript y Git.',
            ],
          },
          tags: ['Symfony 4', 'React', 'Redux.js', 'Scala / Lagom', 'PostgreSQL'],
        },
      ],
    },
    {
      company: 'Fidenslat',
      roles: [
        {
          title: { en: 'Full Stack Developer', es: 'Full Stack Developer' },
          category: 'fullstack',
          period: { en: 'March 2020 - June 2020', es: 'Marzo 2020 - Junio 2020' },
          duration: { en: '4 months', es: '4 meses' },
          location: 'Santiago, Santiago Metropolitan, Chile',
          highlights: {
            en: [
              'Engineered enterprise insurance-sales software on ASP.NET Core and Angular using the ASP Boilerplate framework.',
              'Built reusable, modular Angular UI components backed by clean HTML and CSS layouts.',
              'Implemented server-side business logic in C# and .NET Framework integrated with SQL databases for complex policy and sales workflows.',
            ],
            es: [
              'Desarrollé software empresarial de venta de seguros con ASP.NET Core y Angular sobre la arquitectura de ASP Boilerplate.',
              'Construí componentes modulares y reutilizables en Angular con HTML y CSS enfocados en la experiencia de usuario.',
              'Implementé lógica de negocio en C# y .NET Framework integrada con bases de datos SQL para flujos complejos de pólizas y ventas.',
            ],
          },
          tags: ['ASP.NET Core', 'Angular', 'C#', 'SQL'],
        },
      ],
    },
    {
      company: 'Jobsquare',
      roles: [
        {
          title: { en: 'Junior Frontend Developer', es: 'Junior Frontend Developer' },
          category: 'frontend',
          period: { en: 'February 2019 - May 2019', es: 'Febrero 2019 - Mayo 2019' },
          duration: { en: '4 months', es: '4 meses' },
          location: 'Guayaquil, Guayas, Ecuador',
          highlights: {
            en: [
              'Contributed to Flit, a heavy-transport logistics platform, by building responsive Angular web views and interactive workflows.',
              'Crafted cross-device HTML and CSS UI components in close collaboration with the product engineering team.',
            ],
            es: [
              'Contribuí al desarrollo de Flit, plataforma logística de transporte pesado, construyendo vistas web responsivas y flujos interactivos en Angular.',
              'Implementé componentes de interfaz adaptables a distintos dispositivos con HTML y CSS junto al equipo de ingeniería.',
            ],
          },
          tags: ['Angular', 'HTML5', 'CSS3', 'Git'],
        },
      ],
    },
    {
      company: 'Controliq',
      roles: [
        {
          title: { en: 'Junior Web Developer', es: 'Junior Web Developer' },
          category: 'frontend',
          period: { en: 'October 2018 - January 2019', es: 'Octubre 2018 - Enero 2019' },
          duration: { en: '4 months', es: '4 meses' },
          location: 'Guayaquil, Guayas, Ecuador',
          highlights: {
            en: [
              'Built a desktop access-control dashboard for security guards using Angular and Electron.',
              'Connected intuitive Angular, HTML, and CSS views with Python backend scripts for reliable operational data processing.',
            ],
            es: [
              'Desarrollé una aplicación de escritorio para guardias de seguridad con Angular y Electron enfocada en el control de acceso.',
              'Integré vistas en Angular, HTML y CSS con scripts de Python en el backend para el procesamiento confiable de datos.',
            ],
          },
          tags: ['Angular', 'Electron', 'Python', 'Git'],
        },
      ],
    },
    {
      company: 'Escuela Superior Politécnica del Litoral',
      shortName: 'ESPOL (Assistantships)',
      totalDuration: { en: '10 months', es: '10 meses' },
      roles: [
        {
          title: { en: 'Management Assistant GTSI', es: 'Asistente de Gestión GTSI' },
          category: 'fullstack',
          period: { en: 'October 2017 - February 2018', es: 'Octubre 2017 - Febrero 2018' },
          duration: { en: '5 months', es: '5 meses' },
          location: 'Guayaquil, Guayas, Ecuador',
          highlights: {
            en: [
              "Supported the migration of ESPOL's student academic system, improving operational efficiency and data consistency.",
              'Contributed to the modernized codebase using C#, .NET MVC, and ASP.NET in Visual Studio alongside responsive HTML, CSS, and JavaScript interfaces.',
            ],
            es: [
              'Apoyé la migración del sistema académico estudiantil de ESPOL, mejorando la eficiencia operativa y la consistencia de datos.',
              'Contribuí a la modernización del código con C#, .NET MVC y ASP.NET en Visual Studio junto con interfaces en HTML, CSS y JavaScript.',
            ],
          },
          tags: ['ASP.NET', 'C#', 'MVC', 'JavaScript'],
        },
        {
          title: { en: 'Management Assistant FIEC', es: 'Asistente de Gestión FIEC' },
          category: 'fullstack',
          period: { en: 'May 2017 - September 2017', es: 'Mayo 2017 - Septiembre 2017' },
          duration: { en: '5 months', es: '5 meses' },
          location: 'Guayaquil, Guayas, Ecuador',
          highlights: {
            en: [
              'Collaborated on the next-generation faculty academic control system using PHP and the Symfony framework.',
              'Delivered modular backend enhancements and dynamic JavaScript, HTML, and CSS interfaces with cross-browser compatibility.',
            ],
            es: [
              'Colaboré en la nueva versión del sistema de control académico de la facultad con PHP y Symfony.',
              'Implementé mejoras modulares en backend e interfaces dinámicas en JavaScript, HTML y CSS con compatibilidad entre navegadores.',
            ],
          },
          tags: ['PHP', 'Symfony', 'JavaScript', 'HTML/CSS'],
        },
      ],
    },
  ],
  education: [
    {
      institution: 'UNIR',
      degree: {
        en: "Master's degree, Design and management of technological projects",
        es: 'Maestría en Diseño y Gestión de Proyectos Tecnológicos',
      },
      period: { en: 'March 2023 - April 2024', es: 'Marzo 2023 - Abril 2024' },
    },
    {
      institution: 'Escuela Superior Politécnica del Litoral',
      degree: {
        en: "Engineer's degree, Computer Science",
        es: 'Ingeniería en Ciencias de la Computación',
      },
      period: { en: 'May 2015 - November 2020', es: 'Mayo 2015 - Noviembre 2020' },
    },
  ],
  certifications: [
    {
      category: 'web',
      en: 'Unit Testing with Jest in React',
      es: 'Curso de Unit Testing con Jest en React',
    },
    {
      category: 'management',
      en: 'Diploma in Leadership and Human Talent Management',
      es: 'Diplomado en Liderazgo y Gestión del Talento Humano',
    },
    {
      category: 'web',
      en: 'Closures and Scope in JavaScript',
      es: 'Curso de Closures y Scope en JavaScript',
    },
    {
      category: 'gamedev',
      en: 'Game Maker Studio 2: Introduction to Video Game Development',
      es: 'Curso de Game Maker Studio 2: Introducción a Creación de Videojuegos',
    },
    {
      category: 'gamedev',
      en: 'Game Maker Studio 2: Character Interaction and Attack',
      es: 'Curso de Game Maker Studio 2: Interacción y Ataque de los Personajes',
    },
  ],
  interests: {
    en: [
      'Open-source enthusiast and former member of KOKOA (ESPOL open-source community promoting open-source software and hardware).',
      'Outside the engineering world, I love playing soccer as a goalkeeper.',
    ],
    es: [
      'Entusiasta del código abierto y exmiembro de KOKOA (comunidad open-source de ESPOL dedicada a promover software y hardware libre).',
      'Fuera del ámbito profesional, disfruto jugar fútbol como arquero.',
    ],
  },
};
