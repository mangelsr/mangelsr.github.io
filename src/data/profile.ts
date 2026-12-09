export interface LocalizedText {
  en: string;
  es: string;
}

export interface RoleEntry {
  title: LocalizedText;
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

export interface Profile {
  name: string;
  initials: string;
  headline: LocalizedText;
  tagline: LocalizedText;
  location: string;
  availability: LocalizedText;
  email: string;
  website: string;
  linkedin: string;
  github: string;
  avatar: string;
  summary: LocalizedText;
  stats: { value: string; label: LocalizedText }[];
  topSkills: string[];
  skillGroups: SkillGroup[];
  experience: CompanyExperience[];
  education: EducationEntry[];
  certifications: string[];
  interests: { en: string[]; es: string[] };
}

export const profile: Profile = {
  name: 'Miguel Sanchez',
  initials: 'MS',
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
  website: 'https://mangelsr.github.io/',
  linkedin: 'https://www.linkedin.com/in/mangelsr25',
  github: 'https://github.com/mangelsr',
  avatar: '/profile.jpg',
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
          period: { en: 'May 2026 - Present', es: 'Mayo 2026 - Actualidad' },
          location: 'Guayaquil',
          highlights: {
            en: [
              'Fullstack Developer working across Next.js, TypeScript, Auth0, and FastAPI to deliver modern web applications.',
            ],
            es: [
              'Desarrollador Fullstack trabajando con Next.js, TypeScript, Auth0 y FastAPI para construir aplicaciones web modernas.',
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
          period: { en: 'March 2026 - May 2026', es: 'Marzo 2026 - Mayo 2026' },
          duration: { en: '3 months', es: '3 meses' },
          highlights: {
            en: [],
            es: [],
          },
          tags: ['Frontend', 'TypeScript'],
        },
        {
          title: { en: 'Backend Engineer', es: 'Backend Engineer' },
          period: { en: 'June 2023 - December 2025', es: 'Junio 2023 - Diciembre 2025' },
          duration: { en: '2 years 7 months', es: '2 años 7 meses' },
          location: 'Guayaquil',
          highlights: {
            en: [
              'Maintained and modernized backend solutions by progressively upgrading outdated frameworks, libraries, and programming languages to ensure compatibility and security.',
              'Developed and deployed new features for the product using Angular for frontend functionality and Django for backend services.',
              'Migrated an internal Windows Forms application to a web-based solution using React, enhancing accessibility and user experience.',
              'Leveraged AWS services such as Lambda, EC2, and RDS to optimize application scalability and reliability.',
              'Implemented messaging solutions with RabbitMQ, ensuring efficient communication between system components.',
            ],
            es: [
              'Mantuve y modernicé soluciones backend actualizando progresivamente frameworks, librerías y lenguajes para garantizar compatibilidad y seguridad.',
              'Desarrollé y desplegué nuevas funcionalidades usando Angular en el frontend y Django para servicios backend.',
              'Migré una aplicación interna de Windows Forms a una solución web con React, mejorando la accesibilidad y experiencia de usuario.',
              'Utilicé servicios de AWS como Lambda, EC2 y RDS para optimizar la escalabilidad y fiabilidad de la aplicación.',
              'Implementé soluciones de mensajería con RabbitMQ, asegurando comunicación eficiente entre componentes del sistema.',
            ],
          },
          tags: ['Django', 'Angular', 'React', 'AWS', 'RabbitMQ'],
        },
        {
          title: { en: 'Flutter Engineer', es: 'Flutter Engineer' },
          period: { en: 'April 2022 - June 2023', es: 'Abril 2022 - Junio 2023' },
          duration: { en: '1 year 3 months', es: '1 año 3 meses' },
          location: 'Guayaquil',
          highlights: {
            en: [
              'Designed and developed a Flutter application for migration projects, ensuring a seamless and responsive user experience.',
              'Integrated the application with a local server using web sockets, enabling real-time communication and data synchronization.',
              'Implemented Bloc for state management, ensuring efficient and scalable handling of application states.',
              'Connected the application to hardware components, including cameras, Wi-Fi, and audio devices, ensuring smooth functionality and integration.',
              'Maintained a clean and modular codebase, adhering to best practices and quality standards to ensure long-term maintainability.',
            ],
            es: [
              'Diseñé y desarrollé una aplicación Flutter para proyectos de migración, garantizando una experiencia fluida y responsiva.',
              'Integré la aplicación con un servidor local mediante WebSockets para comunicación y sincronización de datos en tiempo real.',
              'Implementé Bloc para la gestión de estado, asegurando un manejo eficiente y escalable de la aplicación.',
              'Conecté la aplicación con componentes de hardware como cámaras, Wi-Fi y dispositivos de audio.',
              'Mantuve una base de código limpia y modular siguiendo buenas prácticas y estándares de calidad.',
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
          period: { en: 'March 2021 - April 2022', es: 'Marzo 2021 - Abril 2022' },
          duration: { en: '1 year 2 months', es: '1 año 2 meses' },
          location: 'Guayaquil, Guayas, Ecuador',
          highlights: {
            en: [
              'Resolved critical issues in production systems, ensuring high availability and reliability for business operations.',
              'Designed and developed new features, enhancing system functionality and user experience across multiple applications.',
              'Built new systems from scratch, leveraging PHP for backend development, React for frontend interfaces, and Python (Django, Flask) for rapid prototyping and deployment.',
              'Implemented and optimized databases using MySQL and PostgreSQL, ensuring efficient data storage and retrieval.',
              'Collaborated in an Agile environment, utilizing Git for version control and following best practices in Linux-based development workflows.',
            ],
            es: [
              'Resolví incidencias críticas en sistemas productivos, garantizando alta disponibilidad y continuidad operativa.',
              'Diseñé y desarrollé nuevas funcionalidades mejorando la experiencia de usuario en múltiples aplicaciones.',
              'Construí sistemas desde cero utilizando PHP en backend, React en frontend y Python (Django, Flask) para prototipado y despliegue rápido.',
              'Implementé y optimicé bases de datos en MySQL y PostgreSQL.',
              'Colaboré en entornos ágiles usando Git y flujos de desarrollo en Linux.',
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
          period: { en: 'April 2020 - March 2021', es: 'Abril 2020 - Marzo 2021' },
          duration: { en: '1 year', es: '1 año' },
          location: 'Guayaquil, Guayas, Ecuador',
          highlights: {
            en: [
              'Spearheaded the migration of the academic control system from Symfony 2 to Symfony 4, enhancing maintainability and adding advanced reporting features.',
              'Developed and deployed the PC Control system, a remote administration tool for computer labs, focusing on the frontend with React and Redux.js and the backend using Lagom, a Scala-based microservices framework.',
              'Collaborated with cross-functional teams to ensure seamless system updates and deployments, optimizing performance and user experience.',
              'Utilized Git for version control and PostgreSQL for database management, ensuring data integrity and streamlined development processes.',
              'Delivered high-quality software adhering to best practices in PHP, JavaScript, and Linux environments.',
            ],
            es: [
              'Lideré la migración del sistema de control académico de Symfony 2 a Symfony 4, mejorando su mantenibilidad y añadiendo reportes avanzados.',
              'Desarrollé y desplegué el sistema PC Control para administración remota de laboratorios con React y Redux.js en frontend y microservicios en Scala (Lagom) en backend.',
              'Colaboré con equipos multidisciplinarios para actualizaciones y despliegues continuos.',
              'Gestioné bases de datos en PostgreSQL y control de versiones con Git en entornos Linux.',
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
          period: { en: 'March 2020 - June 2020', es: 'Marzo 2020 - Junio 2020' },
          duration: { en: '4 months', es: '4 meses' },
          location: 'Santiago, Santiago Metropolitan, Chile',
          highlights: {
            en: [
              'Developed robust insurance-selling software using ASP.NET Core and Angular, leveraging the ASP Boilerplate framework for enterprise-level functionality.',
              'Designed and implemented modular front-end components with Angular, HTML, and CSS, ensuring a seamless user experience.',
              'Wrote efficient backend logic in C# and .NET Framework, integrating with SQL databases to handle complex data requirements.',
              'Utilized Git for version control, maintaining high code quality and facilitating effective team collaboration.',
            ],
            es: [
              'Desarrollé software de venta de seguros con ASP.NET Core y Angular sobre el framework ASP Boilerplate.',
              'Implementé componentes frontend modulares con Angular, HTML y CSS.',
              'Escribí lógica backend en C# y .NET Framework integrada con bases de datos SQL.',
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
          period: { en: 'February 2019 - May 2019', es: 'Febrero 2019 - Mayo 2019' },
          duration: { en: '4 months', es: '4 meses' },
          location: 'Guayaquil, Guayas, Ecuador',
          highlights: {
            en: [
              'Contributed to the development of Flit, a heavy transport platform, by building a responsive web application using Angular.',
              'Designed and implemented user-friendly front-end components with HTML and CSS, ensuring compatibility across devices.',
              'Collaborated with the development team to enhance application features, optimizing workflows for platform users.',
              'Leveraged Git for version control, ensuring code quality and streamlined team collaboration.',
            ],
            es: [
              'Contribuí al desarrollo de Flit, una plataforma de transporte pesado, construyendo la aplicación web responsiva en Angular.',
              'Diseñé componentes frontend con HTML y CSS optimizados para distintos dispositivos.',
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
          period: { en: 'October 2018 - January 2019', es: 'Octubre 2018 - Enero 2019' },
          duration: { en: '4 months', es: '4 meses' },
          location: 'Guayaquil, Guayas, Ecuador',
          highlights: {
            en: [
              'Developed a dashboard application for security guards using Angular and Electron, providing a seamless interface for access control.',
              'Built responsive and intuitive front-end components with HTML, CSS, and Angular, improving user experience.',
              'Integrated features into the dashboard, leveraging Python for backend data processing and ensuring robust performance.',
              'Utilized Git for version control, enabling efficient collaboration and streamlined code management.',
            ],
            es: [
              'Desarrollé una aplicación de escritorio para guardias de seguridad usando Angular y Electron para control de acceso.',
              'Integré funcionalidades de procesamiento de datos en Python.',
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
          period: { en: 'October 2017 - February 2018', es: 'Octubre 2017 - Febrero 2018' },
          duration: { en: '5 months', es: '5 meses' },
          location: 'Guayaquil, Guayas, Ecuador',
          highlights: {
            en: [
              'Supported the migration of the academic system for ESPOL students, enhancing efficiency and data integrity.',
              'Gained hands-on experience with .NET technologies, C#, and the MVC framework in Visual Studio, contributing to a modernized codebase.',
              'Developed and maintained front-end components using HTML, CSS, and JavaScript, ensuring responsive and user-friendly designs.',
              'Collaborated in web development tasks with ASP.NET, delivering high-quality solutions within tight deadlines.',
            ],
            es: [
              'Apoyé la migración del sistema académico para estudiantes de ESPOL con .NET, C# y MVC en Visual Studio.',
              'Desarrollé y mantuve componentes frontend con HTML, CSS y JavaScript junto con ASP.NET.',
            ],
          },
          tags: ['ASP.NET', 'C#', 'MVC', 'JavaScript'],
        },
        {
          title: { en: 'Management Assistant FIEC', es: 'Asistente de Gestión FIEC' },
          period: { en: 'May 2017 - September 2017', es: 'Mayo 2017 - Septiembre 2017' },
          duration: { en: '5 months', es: '5 meses' },
          location: 'Guayaquil, Guayas, Ecuador',
          highlights: {
            en: [
              'Contributed to the development of the new faculty academic control system using PHP and the Symfony framework.',
              'Enhanced system features by implementing modular and scalable code, improving system maintainability.',
              'Created dynamic front-end interfaces with JavaScript, CSS, and HTML, streamlining user workflows.',
              'Assisted in ensuring cross-browser compatibility and adherence to web development best practices.',
            ],
            es: [
              'Colaboré en el desarrollo del nuevo sistema de control académico de la facultad usando PHP y Symfony.',
              'Creé interfaces dinámicas con JavaScript, CSS y HTML asegurando compatibilidad entre navegadores.',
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
    {
      institution: 'Centro de Estudios Espiritu Santo',
      degree: {
        en: 'High School Diploma, Informatics',
        es: 'Bachillerato en Informática',
      },
      period: { en: '2004 - 2015', es: '2004 - 2015' },
    },
  ],
  certifications: [
    'Curso de Unit Testing con Jest en React',
    'Diplomado en Liderazgo y Gestión del Talento Humano',
    'Curso de Closures y Scope en JavaScript',
    'Curso de Game Maker Studio 2: Introducción a Creación de Videojuegos',
    'Curso de Game Maker Studio 2: Interacción y Ataque de los Personajes',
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
