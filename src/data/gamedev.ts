import type { LocalizedText } from './profile';

export type GameCategory = 'unity' | 'godot' | 'flutter' | 'cpp' | 'tooling';

export type DioramaPreset = 'dungeon' | 'vortex' | 'ballistics' | 'combat' | 'arcade';

export interface GameProject {
  id: string;
  name: string;
  repo: string;
  url: string;
  playableUrl?: string;
  playableLabel?: LocalizedText;
  featured?: boolean;
  year: string;
  engine: string;
  category: GameCategory;
  diorama: DioramaPreset;
  languages: string[];
  stars?: number;
  forks?: number;
  tagline: LocalizedText;
  description: LocalizedText;
  highlights: {
    en: string[];
    es: string[];
  };
  tags: string[];
}

export interface ArchivePrototype {
  name: string;
  url: string;
  tech: string;
  year: string;
  note: LocalizedText;
}

export interface DioramaInfo {
  id: DioramaPreset;
  label: LocalizedText;
  projectRef: string;
  subtitle: LocalizedText;
  hint: LocalizedText;
}

export const gameDevMeta = {
  seoTitle: {
    en: 'Miguel Sanchez — Game Dev & Interactive Three.js Lab',
    es: 'Miguel Sanchez — Game Dev y Laboratorio Interactivo Three.js',
  },
  seoDescription: {
    en: 'Game development portfolio showcasing Unity 6 procedural generation, Godot 4, Flutter Flame, C++ SFML ECS, and interactive Three.js 3D dioramas.',
    es: 'Portafolio de desarrollo de videojuegos: generación procedural en Unity 6, Godot 4, Flutter Flame, C++ SFML ECS y dioramas 3D interactivos con Three.js.',
  },
  badge: {
    en: 'Interactive Three.js Game Lab · Real GitHub Repos',
    es: 'Laboratorio Interactivo Three.js · Repos Reales de GitHub',
  },
  title: {
    en: 'Game Dev & Interactive Worlds',
    es: 'Game Dev y Mundos Interactivos',
  },
  subtitle: {
    en: 'From procedural Unity 6 dungeons and multiplayer netcode to Godot 4 card AI, C++ ECS engines, and published Flutter Flame arcade shooters—explored through real-time Three.js dioramas.',
    es: 'Desde mazmorras procedurales en Unity 6 y netcode multijugador hasta IA de cartas en Godot 4, motores ECS en C++ y shooters arcade publicados en Flutter Flame, presentados con dioramas 3D en tiempo real con Three.js.',
  },
};

export const dioramas: DioramaInfo[] = [
  {
    id: 'dungeon',
    label: { en: 'Procedural Dungeon', es: 'Mazmorra Procedural' },
    projectRef: 'Procedural-Generation',
    subtitle: {
      en: 'Seed-based rooms, corridors & NavMesh pulse nodes',
      es: 'Salas por semilla, pasillos y nodos NavMesh animados',
    },
    hint: {
      en: 'Drag to orbit · Click stage to re-roll dungeon seed',
      es: 'Arrastra para rotar · Clic en la escena para nueva semilla',
    },
  },
  {
    id: 'vortex',
    label: { en: 'Stellar Vortex', es: 'Stellar Vortex' },
    projectRef: 'StellarVortex',
    subtitle: {
      en: 'Twin-stick starfighter, procedural planet & plasma bursts',
      es: 'Nave twin-stick, planeta procedural y ráfagas de plasma',
    },
    hint: {
      en: 'Drag to orbit · Click stage to fire twin plasma lasers',
      es: 'Arrastra para rotar · Clic para disparar láseres de plasma',
    },
  },
  {
    id: 'ballistics',
    label: { en: 'Tactical Ballistics', es: 'Balística Táctica' },
    projectRef: 'Artillery & TanksMultiplayer',
    subtitle: {
      en: 'Rotating turret, parabolic shell arc & shockwave grid',
      es: 'Torreta giratoria, arco parabólico y onda expansiva',
    },
    hint: {
      en: 'Drag to orbit · Click stage to launch artillery shell',
      es: 'Arrastra para rotar · Clic para lanzar proyectil balístico',
    },
  },
  {
    id: 'combat',
    label: { en: 'ECS & Combat Core', es: 'Núcleo ECS y Combate' },
    projectRef: 'ThirdPerson & CPPGameProgramming',
    subtitle: {
      en: 'State-machine arena, orbital slash arcs & ECS component nodes',
      es: 'Arena de estados, arcos de ataque y nodos ECS orbitales',
    },
    hint: {
      en: 'Drag to orbit · Click stage to trigger combo shockwave',
      es: 'Arrastra para rotar · Clic para activar onda de combo',
    },
  },
  {
    id: 'arcade',
    label: { en: 'Shader Arcade Matrix', es: 'Matriz Arcade & Shaders' },
    projectRef: 'Forty-Last-Bet & Breakout',
    subtitle: {
      en: 'Interactive voxel bricks, floating cards & custom ripple wave',
      es: 'Bloques voxel interactivos, cartas 3D y onda shader',
    },
    hint: {
      en: 'Drag to orbit · Click stage to trigger kinetic ripple',
      es: 'Arrastra para rotar · Clic para lanzar pulso cinético',
    },
  },
];

export const gameProjects: GameProject[] = [
  {
    id: 'stellar-vortex',
    name: 'Stellar Vortex',
    repo: 'StellarVortex',
    url: 'https://github.com/mangelsr/StellarVortex',
    playableUrl: 'https://play.google.com/store/apps/details?id=io.github.mangelsr.stellar_vortex&hl=es_419',
    playableLabel: {
      en: 'Google Play',
      es: 'Google Play',
    },
    featured: true,
    year: '2026',
    engine: 'Flutter · Flame 1.37',
    category: 'flutter',
    diorama: 'vortex',
    languages: ['Dart', 'C++', 'CMake'],
    tagline: {
      en: 'Published cross-platform twin-stick arcade space shooter',
      es: 'Shooter espacial twin-stick multiplataforma publicado',
    },
    description: {
      en: 'High-performance dual-stick space shooter built with Flutter and the Flame Game Engine for Mobile, Desktop, and Web. Features 3 distinct ship hulls, procedural HSL planets, custom particle FX, and flagship boss battles.',
      es: 'Shooter espacial dual-stick de alto rendimiento construido con Flutter y Flame Engine para Móvil, Escritorio y Web. Incluye 3 naves jugables, planetas HSL procedurales, motor de partículas propio y jefes cada 5 oleadas.',
    },
    highlights: {
      en: [
        '3 ship classes (Vanguard, Reaper, Leviathan) with unique fire rates and stats',
        'Custom XML spritesheet parser, parallax starfield, and procedural planet textures',
        'Dual input system: WASD + Mouse pointer on desktop and twin virtual joysticks on touch',
      ],
      es: [
        '3 clases de naves (Vanguard, Reaper, Leviathan) con cadencia y estadísticas únicas',
        'Parser XML propio para spritesheets, starfield parallax y planetas procedurales',
        'Sistema dual de control: WASD + ratón en escritorio y joysticks virtuales táctiles',
      ],
    },
    tags: ['Flame Engine', 'Flutter', 'Dart', 'Twin-Stick', 'Particle FX', 'Google Play'],
  },
  {
    id: 'procedural-generation',
    name: 'Procedural Dungeon Generator',
    repo: 'Procedural-Generation',
    url: 'https://github.com/mangelsr/Procedural-Generation',
    featured: true,
    year: '2026',
    engine: 'Unity 6 · URP',
    category: 'unity',
    diorama: 'dungeon',
    languages: ['C#', 'Wolfram Language'],
    tagline: {
      en: 'Seed-based room & corridor PCG pipeline with Marching Squares and NavMesh',
      es: 'Generación procedural de mazmorras por semilla con Marching Squares y NavMesh',
    },
    description: {
      en: 'Modular procedural level generator in Unity 6 (URP) combining deterministic seed placement, directional doorway matching, Marching Squares geometry, rule-based prop decoration, and runtime NavMesh baking.',
      es: 'Generador procedural modular en Unity 6 (URP) que combina colocación determinista por semilla, conexión direccional de pasillos, Marching Squares, decoración por reglas y navegación NavMesh.',
    },
    highlights: {
      en: [
        'ScriptableObject-driven layout configs (RoomLevelLayoutConfig) with finite room templates',
        'Collision validation preventing room/hallway overlaps plus custom Unity Editor buttons',
        'Includes Texture2D drawing extensions and a quaternary min-heap PriorityQueue',
      ],
      es: [
        'Configuración mediante ScriptableObjects (RoomLevelLayoutConfig) y plantillas finitas',
        'Validación de colisiones sin solapamientos y botones personalizados en Unity Editor',
        'Incluye utilidades de renderizado en Texture2D y PriorityQueue cuaternario para pathfinding',
      ],
    },
    tags: ['Unity 6', 'C#', 'PCG', 'Marching Squares', 'NavMesh', 'URP'],
  },
  {
    id: 'forty-last-bet',
    name: 'Fourty Last Bet (Cuarenta)',
    repo: 'Forty-Last-Bet',
    url: 'https://github.com/mangelsr/Forty-Last-Bet',
    playableUrl: 'https://mangelsr.itch.io/fourty-last-bet',
    playableLabel: {
      en: 'Play on Itch.io',
      es: 'Jugar en Itch.io',
    },
    featured: true,
    year: '2026',
    engine: 'Godot 4 · GDScript',
    category: 'godot',
    diorama: 'arcade',
    languages: ['GDScript', 'Python', 'Shell'],
    forks: 1,
    tagline: {
      en: 'Playable digital adaptation of the Ecuadorian card game Cuarenta',
      es: 'Adaptación jugable del tradicional juego ecuatoriano de cartas Cuarenta',
    },
    description: {
      en: 'Built in Godot 4 with an AI opponent, full 40-card deck ruleset, real-time scoring for Caída, Limpia, Ronda, and Cartón, dynamic pop-up VFX, and procedurally generated Control-node cards.',
      es: 'Desarrollado en Godot 4 con oponente IA, reglas completas de la baraja de 40 cartas, puntuación en tiempo real (Caída, Limpia, Ronda, Cartón), VFX dinámicos y cartas generadas proceduralmente.',
    },
    highlights: {
      en: [
        'Complete Cuarenta capture logic: exact matches, sum combinations, and J/Q/K sequences',
        'Procedural card UI rendered natively with Godot Control nodes and custom SVGs',
        'Exported and playable directly in the browser on Itch.io',
      ],
      es: [
        'Lógica completa de captura: coincidencia exacta, sumas y secuencias en escalera',
        'Interfaz de cartas procedural con nodos Control de Godot e íconos SVG propios',
        'Exportado y jugable directamente desde el navegador en Itch.io',
      ],
    },
    tags: ['Godot 4', 'GDScript', 'Card AI', 'Procedural UI', 'Itch.io'],
  },
  {
    id: 'tanks-multiplayer',
    name: 'Tanks Multiplayer',
    repo: 'TanksMultiplayer',
    url: 'https://github.com/mangelsr/TanksMultiplayer',
    featured: true,
    year: '2026',
    engine: 'Unity 2D · Netcode',
    category: 'unity',
    diorama: 'ballistics',
    languages: ['ShaderLab', 'C#', 'HLSL'],
    stars: 1,
    tagline: {
      en: 'Real-time networked tank combat with dedicated server & host/client modes',
      es: 'Combate multijugador de tanques en tiempo real con servidor dedicado y host/cliente',
    },
    description: {
      en: 'Fast-paced 2D multiplayer tank arena built with Unity Netcode for GameObjects, URP, and Cinemachine. Supports authoritative dedicated servers as well as peer host/client lobbies.',
      es: 'Arena multijugador 2D de tanques con Unity Netcode for GameObjects, URP y Cinemachine. Soporta arquitectura de servidor dedicado y partidas Host/Client.',
    },
    highlights: {
      en: [
        'Client-server state synchronization for movement, aiming, projectiles, and coin wallets',
        'Tactical minimap system, health progression, and TextMesh Pro connection menus',
        'Dedicated Server build target support alongside Unity Input System',
      ],
      es: [
        'Sincronización cliente-servidor para movimiento, apuntado, proyectiles y monedas',
        'Sistema de minimapa táctico, gestión de salud y menús de conexión en TextMesh Pro',
        'Soporte para compilación Dedicated Server junto con Unity Input System',
      ],
    },
    tags: ['Unity 2D', 'Netcode', 'Multiplayer', 'C#', 'ShaderLab', 'Cinemachine'],
  },
  {
    id: 'third-person',
    name: 'Third-Person Action Engine',
    repo: 'ThirdPerson',
    url: 'https://github.com/mangelsr/ThirdPerson',
    featured: true,
    year: '2026',
    engine: 'Unity 3D · URP',
    category: 'unity',
    diorama: 'combat',
    languages: ['C#', 'ShaderLab'],
    tagline: {
      en: 'State-machine character controller with melee combat & ledge climbing',
      es: 'Controlador por máquina de estados con combate cuerpo a cuerpo y escalada',
    },
    description: {
      en: 'Extensible third-person action combat prototype in Unity (URP) structured around clean Player and Enemy state machines, target locking, hitbox damage detection, and ledge traversal.',
      es: 'Prototipo de acción en tercera persona en Unity (URP) estructurado con máquinas de estados para jugador y enemigos, fijación de objetivos, hitboxes de combate y escalada de cornisas.',
    },
    highlights: {
      en: [
        'Modular PlayerStateMachine & EnemyStateMachine (Idle, Chasing, Attacking, Dodging, Hanging)',
        'Combat loop with attack combos, blocking, directional dodging, and Targeter lock-on',
        'Cinemachine camera rig integrated with Unity Input System and ForceReceiver knockback',
      ],
      es: [
        'PlayerStateMachine y EnemyStateMachine modulares (Ataque, Esquiva, Bloqueo, Escalada)',
        'Sistema de combate con combos, bloqueo, hitboxes (WeaponDamage) y fijación de objetivo',
        'Cámara Cinemachine integrada con el nuevo Input System y físicas de empuje',
      ],
    },
    tags: ['Unity 3D', 'State Machine', 'Combat System', 'Cinemachine', 'C#'],
  },
  {
    id: 'cpp-game-programming',
    name: 'C++ & SFML Engine Labs',
    repo: 'CPPGameProgramming',
    url: 'https://github.com/mangelsr/CPPGameProgramming',
    featured: true,
    year: '2025',
    engine: 'C++ · SFML · ECS',
    category: 'cpp',
    diorama: 'combat',
    languages: ['C++', 'Makefile'],
    tagline: {
      en: 'From-scratch C++ game architecture: ECS, asset pipelines, AI & particle systems',
      es: 'Arquitectura de videojuegos en C++ desde cero: ECS, gestión de assets, IA y partículas',
    },
    description: {
      en: 'A comprehensive suite of C++ / SFML game programming projects building core engine fundamentals without a commercial editor—covering Entity-Component-System architecture, config-driven levels, and camera systems.',
      es: 'Colección de proyectos en C++ y SFML implementando fundamentos de motores de videojuegos sin editor comercial: arquitectura ECS, niveles por configuración, cámaras y sistemas de partículas.',
    },
    highlights: {
      en: [
        'Custom Entity-Component-System (ECS) managing transforms, physics, collisions, and lifespans',
        'Room-based and follow-cam systems, patrolling/chasing NPC AI, and drag-and-drop grid tools',
        'Data-driven level loaders (level.txt / config.txt) and custom particle emitter labs',
      ],
      es: [
        'Arquitectura Entity-Component-System (ECS) propia para colisiones, movimiento y entidades',
        'Cámaras por sala y seguimiento, IA de patrullaje/persecución y herramientas de grilla',
        'Carga de niveles orientada a datos (level.txt / config.txt) y emisor de partículas',
      ],
    },
    tags: ['C++', 'SFML', 'ECS Architecture', 'Game Loop', 'Makefile'],
  },
  {
    id: 'micro-fps',
    name: 'MicroFPS',
    repo: 'MicroFPS',
    url: 'https://github.com/mangelsr/MicroFPS',
    year: '2026',
    engine: 'Unity 3D',
    category: 'unity',
    diorama: 'ballistics',
    languages: ['C#', 'ShaderLab', 'HLSL'],
    tagline: {
      en: 'Custom-designed FPS level with AI turrets, mobile bots & jetpack traversal',
      es: 'Nivel FPS diseñado a medida con torretas IA, enemigos móviles y jetpack',
    },
    description: {
      en: 'First-person shooter built atop Unity FPS Microgame focusing on custom level pacing, verticality with jetpack pickups, enemy detection modules, and modular weapon switching.',
      es: 'Shooter en primera persona sobre Unity FPS Microgame enfocado en diseño de nivel propio, verticalidad con jetpack, módulos de detección de IA y progresión por objetivos.',
    },
    highlights: {
      en: [
        'Custom spatial level flow balancing vertical jetpack arenas and cover corridors',
        'Separated AI, Gameplay, GameManager, ObjectiveManager, and HUD subsystems',
      ],
      es: [
        'Diseño de nivel propio equilibrando arenas verticales con jetpack y zonas de cobertura',
        'Arquitectura modular separando IA, armas, gestión de objetivos y HUD',
      ],
    },
    tags: ['Unity 3D', 'FPS', 'Level Design', 'Enemy AI', 'C#'],
  },
  {
    id: 'tower-defense',
    name: 'Tower Defense Engine',
    repo: 'TowerDefense',
    url: 'https://github.com/mangelsr/TowerDefense',
    year: '2025',
    engine: 'Unity 3D · NavMesh',
    category: 'unity',
    diorama: 'dungeon',
    languages: ['C#', 'ShaderLab', 'HLSL'],
    tagline: {
      en: 'Wave-based defense architecture with NavMesh pathing & auto-targeting',
      es: 'Motor de defensa por oleadas con rutas NavMesh y apuntado automático',
    },
    description: {
      en: 'Unity tower defense system exploring wave difficulty scaling, automated range targeting, extensible tower prefabs, and economy/health loops.',
      es: 'Sistema Tower Defense en Unity enfocado en escalado de oleadas, detección automática por rango, torres extensibles y gestión de recursos.',
    },
    highlights: {
      en: [
        'Configurable wave spawners with NavMesh path-following enemy agents',
        'Modular tower placement nodes and extensible targeting behaviors',
      ],
      es: [
        'Generación configurable de oleadas con agentes enemigos sobre NavMesh',
        'Nodos de construcción modulares y comportamientos de torres extensibles',
      ],
    },
    tags: ['Unity 3D', 'NavMesh', 'Tower Defense', 'C#', 'ShaderLab'],
  },
  {
    id: 'artillery',
    name: 'Artillery Ballistics',
    repo: 'Artillery',
    url: 'https://github.com/mangelsr/Artillery',
    year: '2025',
    engine: 'Unity · ShaderLab',
    category: 'unity',
    diorama: 'ballistics',
    languages: ['ShaderLab', 'C#', 'HLSL'],
    tagline: {
      en: 'Physics-driven projectile trajectory prototype with HLSL visual effects',
      es: 'Prototipo táctico de balística física con efectos visuales en HLSL',
    },
    description: {
      en: 'Tactical artillery prototype exploring 2D/3D projectile arcs controlled via launch angle and power, obstacle clearance, and custom ShaderLab/HLSL materials.',
      es: 'Prototipo táctico de artillería centrado en arcos parabólicos 2D/3D por ángulo y potencia, obstáculos de escenario y materiales personalizados en ShaderLab/HLSL.',
    },
    highlights: {
      en: [
        'Physics-simulated shell trajectories with adjustable angle, force, and obstacle collision',
        'Custom ShaderGraph/HLSL visual materials plus Doxygen documentation config',
      ],
      es: [
        'Trayectorias físicas con control de ángulo, potencia y colisiones con obstáculos',
        'Efectos en ShaderGraph/HLSL y configuración de documentación con Doxygen',
      ],
    },
    tags: ['Unity', 'Physics', 'ShaderLab', 'HLSL', 'C#'],
  },
  {
    id: 'breakout',
    name: 'Breakout Shader Arcade',
    repo: 'Breakout',
    url: 'https://github.com/mangelsr/Breakout',
    year: '2025',
    engine: 'Unity · ShaderLab',
    category: 'unity',
    diorama: 'arcade',
    languages: ['ShaderLab', 'C#', 'HLSL'],
    tagline: {
      en: 'Extensible brick-breaker prototype driven by C# physics & ShaderLab visuals',
      es: 'Prototipo Arkanoid extensible con física en C# y visuales en ShaderLab',
    },
    description: {
      en: 'Clean Unity recreation of the classic arcade brick-breaker loop featuring configurable brick grids, reflection physics, and custom ShaderLab/HLSL rendering.',
      es: 'Recreación en Unity del clásico arcade rompe-bloques con mallas configurables de ladrillos, física de rebotes y shaders personalizados en ShaderLab/HLSL.',
    },
    highlights: {
      en: [
        'Configurable brick grid prefabs designed for multi-hit bricks and power-up extensions',
        'Visual styling predominantly powered by custom ShaderLab and HLSL shaders',
      ],
      es: [
        'Grilla configurable de bloques preparada para múltiples impactos y power-ups',
        'Estética impulsada por shaders personalizados en ShaderLab y HLSL',
      ],
    },
    tags: ['Unity', 'ShaderLab', 'HLSL', 'Arcade', 'C#'],
  },
  {
    id: 'nexus-launcher',
    name: 'Nexus Game Launcher',
    repo: 'nexus-launcher',
    url: 'https://github.com/mangelsr/nexus-launcher',
    year: '2026',
    engine: 'Electron · React · TS',
    category: 'tooling',
    diorama: 'vortex',
    languages: ['TypeScript', 'CSS', 'HTML'],
    tagline: {
      en: 'Desktop game launcher download manager with Node.js streams & typed IPC',
      es: 'Launcher de juegos en Electron con gestor de descargas por streams e IPC tipado',
    },
    description: {
      en: 'High-performance game distribution client built with Electron, React, and TypeScript. Streams game builds efficiently in the main process while reporting live speed and progress to the UI over IPC.',
      es: 'Cliente de escritorio para distribución de juegos hecho con Electron, React y TypeScript. Descarga builds mediante streams de Node.js reportando velocidad y progreso en tiempo real vía IPC.',
    },
    highlights: {
      en: [
        'Node.js HTTPS streaming DownloadManager domain layer decoupled from React UI',
        'Preload-secured Main ↔ Renderer IPC bridge with Electron Forge packaging',
      ],
      es: [
        'Capa de dominio DownloadManager con streams HTTPS desacoplada de la UI React',
        'Comunicación IPC segura con preload scripts y empaquetado con Electron Forge',
      ],
    },
    tags: ['Electron', 'TypeScript', 'React', 'IPC', 'Game Tooling'],
  },
];

export const archivePrototypes: ArchivePrototype[] = [
  {
    name: 'Pong (Godot)',
    url: 'https://github.com/mangelsr/Pong',
    tech: 'GDScript · Godot',
    year: '2023',
    note: {
      en: 'Classic two-paddle arcade loop warmup in Godot',
      es: 'Práctica clásica de Pong en Godot',
    },
  },
  {
    name: 'Flappy Birds (Godot)',
    url: 'https://github.com/mangelsr/flappy-birds',
    tech: 'GDScript · Godot',
    year: '2023',
    note: {
      en: 'Side-scrolling gravity & pipe spawner study in Godot',
      es: 'Estudio de gravedad y obstáculos en Godot',
    },
  },
  {
    name: 'EBAC Unity Labs',
    url: 'https://github.com/mangelsr/EBAC_Unity',
    tech: 'C# · Unity',
    year: '2025',
    note: {
      en: 'C# scripting exercises and Unity fundamentals',
      es: 'Ejercicios de scripting en C# y fundamentos de Unity',
    },
  },
];

const publishedCount = gameProjects.filter((p) => Boolean(p.playableUrl)).length;

export const gameDevStats = [
  {
    value: `${gameProjects.length}+`,
    label: { en: 'Public Game Repos', es: 'Repos Públicos de Juegos' },
  },
  {
    value: String(publishedCount),
    label: { en: 'Published Releases', es: 'Lanzamientos Publicados' },
  },
  {
    value: '4 Engines',
    label: { en: 'Unity · Godot · Flame · SFML', es: 'Unity · Godot · Flame · SFML' },
  },
];

export const gameDevCapabilities = [
  {
    title: { en: 'Engines & Frameworks', es: 'Motores y Frameworks' },
    items: ['Unity 6 / 2022 LTS', 'Godot 4', 'Flame Engine (Flutter)', 'SFML (C++)', 'Three.js (WebGL)'],
  },
  {
    title: { en: 'Gameplay & Systems', es: 'Sistemas y Gameplay' },
    items: [
      'Procedural Generation (PCG)',
      'Entity-Component-System (ECS)',
      'Finite State Machines',
      'Netcode for GameObjects',
      'NavMesh & Pathfinding',
    ],
  },
  {
    title: { en: 'Graphics, Shaders & Tooling', es: 'Gráficos, Shaders y Tooling' },
    items: [
      'URP · ShaderLab · HLSL',
      'GLSL / Three.js WebGL',
      'Cinemachine & Particle FX',
      'Custom Unity Editor Tools',
      'Electron Game Launchers',
    ],
  },
];
