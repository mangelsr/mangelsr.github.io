import * as THREE from 'three';
import type { DioramaPreset } from '../data/gamedev';

export interface StageTelemetry {
  fps: number;
  triangles: number;
  calls: number;
  seed: number;
  preset: DioramaPreset;
}

export interface GameDevStageController {
  setPreset: (preset: DioramaPreset) => void;
  setWireframe: (enabled: boolean) => void;
  setAutoRotate: (enabled: boolean) => void;
  triggerAction: () => void;
  rerollSeed: () => void;
  dispose: () => void;
}

interface StageOptions {
  canvas: HTMLCanvasElement;
  initialPreset?: DioramaPreset;
  onTelemetry?: (stats: StageTelemetry) => void;
  onPresetChange?: (preset: DioramaPreset) => void;
}

interface ThemeColors {
  bg: number;
  accent: number;
  accent2: number;
  warm: number;
  emerald: number;
  grid: number;
  surface: number;
  wireOpacity: number;
}

const DARK_COLORS: ThemeColors = {
  bg: 0x050814,
  accent: 0x38bdf8,
  accent2: 0x818cf8,
  warm: 0xf59e0b,
  emerald: 0x34d399,
  grid: 0x1e293b,
  surface: 0x0f172a,
  wireOpacity: 0.35,
};

const LIGHT_COLORS: ThemeColors = {
  bg: 0xeef3fb,
  accent: 0x0284c7,
  accent2: 0x4f46e5,
  warm: 0xd97706,
  emerald: 0x059669,
  grid: 0xcbd5e1,
  surface: 0xdbeafe,
  wireOpacity: 0.28,
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createGlowTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.3, 'rgba(255,255,255,0.75)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function disposeObject3D(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.Line || child instanceof THREE.Points) {
      child.geometry?.dispose();
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const m of mats) {
        m?.dispose();
      }
    }
  });
}

interface BurstParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

export function initGameDevStage(options: StageOptions): GameDevStageController {
  const { canvas, initialPreset = 'dungeon', onTelemetry, onPresetChange } = options;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return {
      setPreset: () => {},
      setWireframe: () => {},
      setAutoRotate: () => {},
      triggerAction: () => {},
      rerollSeed: () => {},
      dispose: () => {},
    };
  }

  const getColors = (): ThemeColors =>
    document.documentElement.dataset.theme === 'light' ? LIGHT_COLORS : DARK_COLORS;

  let colors = getColors();
  let currentPreset: DioramaPreset = initialPreset;
  let wireframeEnabled = false;
  let autoRotate = true;
  let currentSeed = 42069;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(colors.bg, 0.022);

  const camera = new THREE.PerspectiveCamera(46, 16 / 10, 0.1, 140);
  const targetSpherical = new THREE.Spherical(13.5, Math.PI * 0.34, Math.PI * 0.22);
  const currentSpherical = new THREE.Spherical().copy(targetSpherical);
  const lookTarget = new THREE.Vector3(0, 0.4, 0);

  const updateSize = () => {
    const parent = canvas.parentElement;
    const width = Math.max(parent?.clientWidth || canvas.clientWidth || 640, 280);
    const height = Math.max(parent?.clientHeight || canvas.clientHeight || 420, 260);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
  };
  updateSize();

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(colors.accent, 1.8);
  keyLight.position.set(8, 12, 8);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(colors.accent2, 1.2);
  fillLight.position.set(-9, 6, -7);
  scene.add(fillLight);

  const pointLight = new THREE.PointLight(colors.warm, 1.4, 24);
  pointLight.position.set(0, 3.5, 0);
  scene.add(pointLight);

  // Custom GLSL holographic floor grid
  const floorUniforms = {
    uTime: { value: 0 },
    uColor1: { value: new THREE.Color(colors.accent) },
    uColor2: { value: new THREE.Color(colors.accent2) },
    uPulse: { value: 0 },
  };

  const floorMat = new THREE.ShaderMaterial({
    uniforms: floorUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      varying float vDist;
      uniform float uTime;
      uniform float uPulse;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float d = length(pos.xz);
        vDist = d;
        pos.y += sin(d * 0.9 - uTime * 2.4) * 0.08 * (1.0 + uPulse * 2.5);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      varying float vDist;
      uniform float uTime;
      uniform vec3 uColor1;
      uniform vec3 uColor2;
      uniform float uPulse;
      void main() {
        vec2 grid = abs(fract(vUv * 22.0 - 0.5) - 0.5) / fwidth(vUv * 22.0);
        float line = min(grid.x, grid.y);
        float gridAlpha = 1.0 - min(line, 1.0);
        float radialFade = smoothstep(14.0, 2.5, vDist);
        float ring = smoothstep(0.45, 0.0, abs(fract(vDist * 0.22 - uTime * 0.35) - 0.5));
        vec3 col = mix(uColor1, uColor2, smoothstep(0.0, 10.0, vDist));
        float alpha = (gridAlpha * 0.32 + ring * 0.14 + uPulse * 0.18) * radialFade;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.65));
      }
    `,
  });

  const floorGeo = new THREE.PlaneGeometry(28, 28, 48, 48);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.position.y = -1.65;
  scene.add(floorMesh);

  // Ambient starfield
  const glowTex = createGlowTexture();
  const starCount = 220;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 14 + Math.random() * 24;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) * 0.65 + 2;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: colors.accent,
    size: 0.24,
    map: glowTex,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);

  // Diorama container & active burst particles
  const dioramaGroup = new THREE.Group();
  scene.add(dioramaGroup);

  const fxGroup = new THREE.Group();
  scene.add(fxGroup);
  const burstParticles: BurstParticle[] = [];

  const spawnBurst = (origin: THREE.Vector3, colorHex: number, count = 18, speed = 4.5) => {
    const pGeo = new THREE.OctahedronGeometry(0.11, 0);
    for (let i = 0; i < count; i++) {
      const pMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 1,
      });
      const mesh = new THREE.Mesh(pGeo.clone(), pMat);
      mesh.position.copy(origin);
      const dir = new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        Math.random() * 1.4 + 0.2,
        (Math.random() - 0.5) * 2
      ).normalize();
      fxGroup.add(mesh);
      burstParticles.push({
        mesh,
        vel: dir.multiplyScalar(speed * (0.45 + Math.random() * 0.8)),
        life: 0,
        maxLife: 0.55 + Math.random() * 0.45,
      });
    }
    pGeo.dispose();
  };

  // Per-preset dynamic update hooks
  let updatePresetFn: (elapsed: number, dt: number) => void = () => {};
  let triggerPresetActionFn: () => void = () => {};

  const applyWireframeToDiorama = () => {
    dioramaGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.userData.allowWireframe !== false) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (m instanceof THREE.MeshStandardMaterial || m instanceof THREE.MeshPhongMaterial) {
            m.wireframe = wireframeEnabled;
          }
        }
      }
    });
  };

  // ========================
  // 1. PROCEDURAL DUNGEON
  // ========================
  const buildDungeonDiorama = () => {
    const rand = mulberry32(currentSeed);
    const rooms: { x: number; z: number; w: number; d: number; h: number }[] = [];
    const targetRooms = 7;

    for (let i = 0; i < 40 && rooms.length < targetRooms; i++) {
      const w = 1.4 + rand() * 1.6;
      const d = 1.4 + rand() * 1.6;
      const h = 0.45 + rand() * 0.85;
      const x = (rand() - 0.5) * 8.2;
      const z = (rand() - 0.5) * 8.2;
      const overlaps = rooms.some(
        (r) => Math.abs(r.x - x) < (r.w + w) * 0.62 && Math.abs(r.z - z) < (r.d + d) * 0.62
      );
      if (!overlaps) {
        rooms.push({ x, z, w, d, h });
      }
    }

    if (rooms.length === 0) {
      rooms.push({ x: 0, z: 0, w: 2.2, d: 2.2, h: 0.8 });
    }

    const roomMeshes: THREE.Mesh[] = [];
    const pathPoints: THREE.Vector3[] = [];

    rooms.forEach((r, idx) => {
      const isSeedRoom = idx === 0;
      const color = isSeedRoom ? colors.emerald : idx === rooms.length - 1 ? colors.warm : colors.accent;
      const boxGeo = new THREE.BoxGeometry(r.w, r.h, r.d);
      const boxMat = new THREE.MeshStandardMaterial({
        color: colors.surface,
        emissive: color,
        emissiveIntensity: 0.22,
        roughness: 0.35,
        metalness: 0.55,
      });
      const mesh = new THREE.Mesh(boxGeo, boxMat);
      mesh.position.set(r.x, -1.2 + r.h / 2, r.z);
      dioramaGroup.add(mesh);
      roomMeshes.push(mesh);

      const edges = new THREE.EdgesGeometry(boxGeo);
      const edgeMat = new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity: 0.88,
      });
      const wire = new THREE.LineSegments(edges, edgeMat);
      mesh.add(wire);

      // Doorway beacon node on top
      const nodeGeo = new THREE.OctahedronGeometry(0.16, 0);
      const nodeMat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.9,
      });
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.set(r.x, -1.2 + r.h + 0.36, r.z);
      node.userData.floatBase = node.position.y;
      node.userData.phase = idx * 0.8;
      dioramaGroup.add(node);

      pathPoints.push(new THREE.Vector3(r.x, -1.2 + r.h + 0.18, r.z));
    });

    // Corridors connecting sequential rooms
    for (let i = 0; i < rooms.length - 1; i++) {
      const a = rooms[i];
      const b = rooms[i + 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;

      // L-shaped corridor (Manhattan)
      const seg1Len = Math.max(Math.abs(dx), 0.35);
      const seg1Geo = new THREE.BoxGeometry(seg1Len, 0.14, 0.36);
      const segMat = new THREE.MeshStandardMaterial({
        color: colors.accent2,
        emissive: colors.accent2,
        emissiveIntensity: 0.35,
        roughness: 0.4,
        metalness: 0.4,
      });
      const seg1 = new THREE.Mesh(seg1Geo, segMat);
      seg1.position.set(a.x + dx / 2, -1.12, a.z);
      dioramaGroup.add(seg1);

      const seg2Len = Math.max(Math.abs(dz), 0.35);
      const seg2Geo = new THREE.BoxGeometry(0.36, 0.14, seg2Len);
      const seg2 = new THREE.Mesh(seg2Geo, segMat.clone());
      seg2.position.set(b.x, -1.12, a.z + dz / 2);
      dioramaGroup.add(seg2);
    }

    // NavMesh spline & agent orb
    let navCurve: THREE.CatmullRomCurve3 | null = null;
    let navOrb: THREE.Mesh | null = null;
    if (pathPoints.length >= 2) {
      navCurve = new THREE.CatmullRomCurve3(pathPoints, true);
      const tubeGeo = new THREE.TubeGeometry(navCurve, 72, 0.035, 6, true);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: colors.emerald,
        transparent: true,
        opacity: 0.65,
      });
      const tube = new THREE.Mesh(tubeGeo, tubeMat);
      tube.userData.allowWireframe = false;
      dioramaGroup.add(tube);

      navOrb = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 16, 16),
        new THREE.MeshBasicMaterial({ color: colors.emerald })
      );
      navOrb.userData.allowWireframe = false;
      dioramaGroup.add(navOrb);
    }

    let spawnTimer = 0;
    updatePresetFn = (elapsed, dt) => {
      spawnTimer = Math.min(spawnTimer + dt * 3.2, 1);
      const ease = 1 - Math.pow(1 - spawnTimer, 3);
      dioramaGroup.scale.y = Math.max(0.05, ease);

      dioramaGroup.children.forEach((child) => {
        if (typeof child.userData.floatBase === 'number') {
          child.position.y =
            child.userData.floatBase + Math.sin(elapsed * 2.4 + child.userData.phase) * 0.12;
          child.rotation.y = elapsed * 1.4;
        }
      });

      if (navCurve && navOrb) {
        const t = (elapsed * 0.14) % 1;
        navOrb.position.copy(navCurve.getPointAt(t));
      }
    };

    triggerPresetActionFn = () => {
      currentSeed = Math.floor(10000 + Math.random() * 89999);
      rebuildDiorama();
      spawnBurst(new THREE.Vector3(0, 0.2, 0), colors.emerald, 20, 5.2);
    };
  };

  // ========================
  // 2. STELLAR VORTEX (SPACE SHOOTER)
  // ========================
  const buildVortexDiorama = () => {
    const shipGroup = new THREE.Group();
    shipGroup.position.set(-1.4, 0.6, 0.6);
    dioramaGroup.add(shipGroup);

    const hullMat = new THREE.MeshStandardMaterial({
      color: colors.surface,
      emissive: colors.accent,
      emissiveIntensity: 0.28,
      metalness: 0.7,
      roughness: 0.25,
    });
    const wingMat = new THREE.MeshStandardMaterial({
      color: colors.accent2,
      emissive: colors.accent2,
      emissiveIntensity: 0.35,
      metalness: 0.6,
      roughness: 0.3,
    });

    // Fuselage
    const fuselageGeo = new THREE.ConeGeometry(0.42, 2.2, 6);
    fuselageGeo.rotateX(Math.PI / 2);
    const fuselage = new THREE.Mesh(fuselageGeo, hullMat);
    shipGroup.add(fuselage);

    // Wings
    const wingGeo = new THREE.BoxGeometry(2.6, 0.08, 0.72);
    const wings = new THREE.Mesh(wingGeo, wingMat);
    wings.position.set(0, -0.05, -0.25);
    shipGroup.add(wings);

    // Cockpit
    const cockpitGeo = new THREE.SphereGeometry(0.24, 12, 12);
    cockpitGeo.scale(0.8, 0.6, 1.5);
    const cockpit = new THREE.Mesh(
      cockpitGeo,
      new THREE.MeshBasicMaterial({ color: colors.accent })
    );
    cockpit.position.set(0, 0.22, 0.15);
    shipGroup.add(cockpit);

    // Thruster flames
    const thrusterGeo = new THREE.ConeGeometry(0.14, 0.75, 8);
    thrusterGeo.rotateX(-Math.PI / 2);
    const thrusterMat = new THREE.MeshBasicMaterial({
      color: colors.warm,
      transparent: true,
      opacity: 0.85,
    });
    const thrusterL = new THREE.Mesh(thrusterGeo, thrusterMat);
    thrusterL.position.set(-0.48, -0.05, -0.95);
    const thrusterR = new THREE.Mesh(thrusterGeo.clone(), thrusterMat.clone());
    thrusterR.position.set(0.48, -0.05, -0.95);
    shipGroup.add(thrusterL, thrusterR);

    // Procedural Shader Planet
    const planetUniforms = {
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(colors.accent2) },
      uColorB: { value: new THREE.Color(colors.accent) },
    };
    const planetMat = new THREE.ShaderMaterial({
      uniforms: planetUniforms,
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vPos;
        uniform float uTime;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        void main() {
          float band = sin(vPos.y * 4.5 + sin(vPos.x * 2.5 + uTime * 0.7) * 1.4) * 0.5 + 0.5;
          vec3 base = mix(uColorA, uColorB, band);
          float fresnel = pow(1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 2.4);
          vec3 col = base * 0.75 + uColorB * fresnel * 0.9;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const planet = new THREE.Mesh(new THREE.SphereGeometry(1.65, 32, 32), planetMat);
    planet.position.set(2.8, 0.9, -2.2);
    planet.userData.allowWireframe = false;
    dioramaGroup.add(planet);

    const planetRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.45, 0.045, 8, 64),
      new THREE.MeshBasicMaterial({ color: colors.accent, transparent: true, opacity: 0.55 })
    );
    planetRing.position.copy(planet.position);
    planetRing.rotation.set(Math.PI * 0.38, 0.25, 0);
    dioramaGroup.add(planetRing);

    // Meteors
    const rand = mulberry32(currentSeed);
    const meteors: THREE.Mesh[] = [];
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.24 + rand() * 0.28, 0),
        new THREE.MeshStandardMaterial({
          color: colors.surface,
          emissive: colors.warm,
          emissiveIntensity: 0.18,
          roughness: 0.8,
        })
      );
      m.position.set((rand() - 0.5) * 9, (rand() - 0.3) * 3.2, (rand() - 0.5) * 7);
      m.userData.spin = new THREE.Vector3(rand() * 1.5, rand() * 1.5, rand() * 1.2);
      dioramaGroup.add(m);
      meteors.push(m);
    }

    // Active lasers
    const lasers: { mesh: THREE.Mesh; vel: THREE.Vector3; life: number }[] = [];
    const fireLasers = () => {
      const boltGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.85, 6);
      boltGeo.rotateX(Math.PI / 2);
      const offsets = [new THREE.Vector3(-0.7, -0.05, 0.8), new THREE.Vector3(0.7, -0.05, 0.8)];
      for (const off of offsets) {
        const bolt = new THREE.Mesh(
          boltGeo.clone(),
          new THREE.MeshBasicMaterial({ color: colors.emerald })
        );
        bolt.userData.allowWireframe = false;
        bolt.position.copy(shipGroup.position).add(off);
        bolt.rotation.copy(shipGroup.rotation);
        const dir = new THREE.Vector3(0, 0, 1).applyEuler(shipGroup.rotation).multiplyScalar(14);
        dioramaGroup.add(bolt);
        lasers.push({ mesh: bolt, vel: dir, life: 0 });
      }
      boltGeo.dispose();
    };

    updatePresetFn = (elapsed, dt) => {
      planetUniforms.uTime.value = elapsed;
      shipGroup.position.y = 0.65 + Math.sin(elapsed * 2.1) * 0.22;
      shipGroup.rotation.z = Math.sin(elapsed * 1.3) * 0.22;
      shipGroup.rotation.y = Math.sin(elapsed * 0.8) * 0.25 + 0.35;

      const thrustScale = 0.85 + Math.sin(elapsed * 26) * 0.25;
      thrusterL.scale.set(1, 1, thrustScale);
      thrusterR.scale.set(1, 1, thrustScale);

      planetRing.rotation.z = elapsed * 0.35;

      for (const m of meteors) {
        m.rotation.x += m.userData.spin.x * dt;
        m.rotation.y += m.userData.spin.y * dt;
      }

      for (let i = lasers.length - 1; i >= 0; i--) {
        const l = lasers[i];
        l.life += dt;
        l.mesh.position.addScaledVector(l.vel, dt);
        if (l.life > 0.9) {
          dioramaGroup.remove(l.mesh);
          disposeObject3D(l.mesh);
          lasers.splice(i, 1);
        }
      }
    };

    triggerPresetActionFn = () => {
      fireLasers();
      spawnBurst(shipGroup.position.clone().add(new THREE.Vector3(0, 0, 1)), colors.accent, 10, 3.2);
    };
  };

  // ========================
  // 3. TACTICAL BALLISTICS (ARTILLERY / TANKS)
  // ========================
  const buildBallisticsDiorama = () => {
    const rand = mulberry32(currentSeed);

    // Stepped terrain blocks
    for (let x = -4; x <= 4; x++) {
      for (let z = -3; z <= 3; z++) {
        const dist = Math.hypot(x, z);
        if (dist > 4.6) continue;
        const h = 0.2 + Math.abs(Math.sin(x * 0.6 + z * 0.4 + rand() * 0.2)) * 0.7;
        const tile = new THREE.Mesh(
          new THREE.BoxGeometry(0.88, h, 0.88),
          new THREE.MeshStandardMaterial({
            color: colors.surface,
            emissive: colors.accent2,
            emissiveIntensity: 0.12,
            roughness: 0.6,
          })
        );
        tile.position.set(x * 0.95, -1.5 + h / 2, z * 0.95);
        dioramaGroup.add(tile);
      }
    }

    // Tank / Artillery Turret
    const turretPos = new THREE.Vector3(-2.8, -0.55, 0.4);
    const tankGroup = new THREE.Group();
    tankGroup.position.copy(turretPos);
    dioramaGroup.add(tankGroup);

    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.45, 0.9),
      new THREE.MeshStandardMaterial({
        color: colors.accent,
        emissive: colors.accent,
        emissiveIntensity: 0.25,
        metalness: 0.5,
      })
    );
    tankGroup.add(chassis);

    const headPivot = new THREE.Group();
    headPivot.position.y = 0.35;
    tankGroup.add(headPivot);

    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 14, 10),
      new THREE.MeshStandardMaterial({ color: colors.accent2, metalness: 0.6 })
    );
    headPivot.add(dome);

    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 1.25, 10),
      new THREE.MeshStandardMaterial({ color: colors.warm, emissive: colors.warm, emissiveIntensity: 0.25 })
    );
    barrel.rotation.z = -Math.PI * 0.3;
    barrel.position.set(0.55, 0.32, 0);
    headPivot.add(barrel);

    // Target beacon
    const targetPos = new THREE.Vector3(2.8, -0.7, -0.4);
    const targetRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.6, 0.05, 8, 32),
      new THREE.MeshBasicMaterial({ color: colors.warm })
    );
    targetRing.rotation.x = Math.PI / 2;
    targetRing.position.copy(targetPos);
    dioramaGroup.add(targetRing);

    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 12, 12),
      new THREE.MeshBasicMaterial({ color: colors.warm })
    );
    shell.userData.allowWireframe = false;
    dioramaGroup.add(shell);

    let arcLine: THREE.Line | null = null;
    const rebuildArc = () => {
      if (arcLine) {
        dioramaGroup.remove(arcLine);
        disposeObject3D(arcLine);
      }
      const pts: THREE.Vector3[] = [];
      const start = turretPos.clone().add(new THREE.Vector3(0.7, 0.85, 0));
      const peak = 2.9;
      for (let i = 0; i <= 32; i++) {
        const t = i / 32;
        const p = new THREE.Vector3().lerpVectors(start, targetPos, t);
        p.y += Math.sin(t * Math.PI) * peak;
        pts.push(p);
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      arcLine = new THREE.Line(
        geo,
        new THREE.LineBasicMaterial({ color: colors.warm, transparent: true, opacity: 0.65 })
      );
      dioramaGroup.add(arcLine);
    };
    rebuildArc();

    let flightT = 0;
    updatePresetFn = (elapsed, dt) => {
      flightT += dt * 0.72;
      if (flightT >= 1) {
        flightT = 0;
        spawnBurst(targetPos.clone().add(new THREE.Vector3(0, 0.2, 0)), colors.warm, 14, 4.0);
      }
      const start = turretPos.clone().add(new THREE.Vector3(0.7, 0.85, 0));
      shell.position.lerpVectors(start, targetPos, flightT);
      shell.position.y += Math.sin(flightT * Math.PI) * 2.9;

      targetRing.scale.setScalar(0.9 + Math.sin(elapsed * 5) * 0.14);
      headPivot.rotation.y = Math.atan2(-(targetPos.z - turretPos.z), targetPos.x - turretPos.x);
    };

    triggerPresetActionFn = () => {
      targetPos.set(1.5 + Math.random() * 2.2, -0.7, (Math.random() - 0.5) * 3.8);
      targetRing.position.copy(targetPos);
      rebuildArc();
      flightT = 0;
      spawnBurst(turretPos.clone().add(new THREE.Vector3(0.7, 0.85, 0)), colors.accent, 10, 3.0);
    };
  };

  // ========================
  // 4. ECS & COMBAT CORE
  // ========================
  const buildCombatDiorama = () => {
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.15, 0),
      new THREE.MeshStandardMaterial({
        color: colors.surface,
        emissive: colors.accent,
        emissiveIntensity: 0.4,
        metalness: 0.7,
        roughness: 0.2,
      })
    );
    core.position.y = 0.5;
    dioramaGroup.add(core);

    const coreWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.38, 0)),
      new THREE.LineBasicMaterial({ color: colors.accent, transparent: true, opacity: 0.85 })
    );
    core.add(coreWire);

    // 3 orbital ECS system rings + nodes
    const ringConfigs = [
      { radius: 2.3, color: colors.accent, tiltX: 0.55, tiltZ: 0.2, speed: 0.9 },
      { radius: 2.95, color: colors.accent2, tiltX: -0.65, tiltZ: 0.5, speed: -0.7 },
      { radius: 3.6, color: colors.emerald, tiltX: 0.25, tiltZ: -0.75, speed: 0.55 },
    ];

    const pivots: { group: THREE.Group; speed: number }[] = [];
    ringConfigs.forEach((cfg, idx) => {
      const pivot = new THREE.Group();
      pivot.position.y = 0.5;
      pivot.rotation.set(cfg.tiltX, idx * 0.8, cfg.tiltZ);
      dioramaGroup.add(pivot);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(cfg.radius, 0.028, 8, 72),
        new THREE.MeshBasicMaterial({ color: cfg.color, transparent: true, opacity: 0.6 })
      );
      ring.rotation.x = Math.PI / 2;
      pivot.add(ring);

      for (let n = 0; n < 3; n++) {
        const angle = (n / 3) * Math.PI * 2;
        const node = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 0.28, 0.28),
          new THREE.MeshStandardMaterial({
            color: cfg.color,
            emissive: cfg.color,
            emissiveIntensity: 0.65,
          })
        );
        node.position.set(Math.cos(angle) * cfg.radius, 0, Math.sin(angle) * cfg.radius);
        pivot.add(node);
      }

      pivots.push({ group: pivot, speed: cfg.speed });
    });

    // Slash arc
    const slashArc = new THREE.Mesh(
      new THREE.TorusGeometry(2.2, 0.06, 6, 32, Math.PI * 0.7),
      new THREE.MeshBasicMaterial({ color: colors.warm, transparent: true, opacity: 0.85 })
    );
    slashArc.position.y = 0.5;
    slashArc.rotation.x = Math.PI / 2;
    dioramaGroup.add(slashArc);

    let burstScale = 1;
    updatePresetFn = (elapsed, dt) => {
      burstScale += (1 - burstScale) * Math.min(dt * 6, 1);
      core.rotation.y = elapsed * 0.7;
      core.rotation.x = Math.sin(elapsed * 0.5) * 0.25;
      core.scale.setScalar(burstScale);
      slashArc.rotation.z = elapsed * 2.8;

      for (const p of pivots) {
        p.group.rotation.y += p.speed * dt;
      }
    };

    triggerPresetActionFn = () => {
      burstScale = 1.35;
      spawnBurst(new THREE.Vector3(0, 0.5, 0), colors.warm, 22, 5.5);
    };
  };

  // ========================
  // 5. SHADER ARCADE MATRIX (CARDS / BREAKOUT)
  // ========================
  const buildArcadeDiorama = () => {
    const tiles: THREE.Mesh[] = [];
    const cols = 6;
    const rows = 4;
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const color = (c + r) % 2 === 0 ? colors.accent : colors.accent2;
        const tile = new THREE.Mesh(
          new THREE.BoxGeometry(0.86, 0.22, 1.18),
          new THREE.MeshStandardMaterial({
            color: colors.surface,
            emissive: color,
            emissiveIntensity: 0.32,
            roughness: 0.25,
            metalness: 0.5,
          })
        );
        tile.position.set((c - (cols - 1) / 2) * 1.15, 0.4, (r - (rows - 1) / 2) * 1.45);
        tile.userData.baseX = tile.position.x;
        tile.userData.baseZ = tile.position.z;
        tile.userData.index = c + r;
        dioramaGroup.add(tile);
        tiles.push(tile);
      }
    }

    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 16, 16),
      new THREE.MeshBasicMaterial({ color: colors.warm })
    );
    ball.userData.allowWireframe = false;
    dioramaGroup.add(ball);

    let rippleOriginTime = -10;
    let rippleStrength = 0;

    updatePresetFn = (elapsed, dt) => {
      rippleStrength = Math.max(0, rippleStrength - dt * 1.1);
      for (const tile of tiles) {
        const dist = Math.hypot(tile.userData.baseX, tile.userData.baseZ);
        const wave = Math.sin(dist * 1.1 - elapsed * 3.0) * 0.24;
        const ripple =
          rippleStrength * Math.sin(dist * 2.2 - (elapsed - rippleOriginTime) * 9.0) * 0.75;
        tile.position.y = 0.35 + wave + ripple;
        tile.rotation.x = Math.sin(elapsed * 1.8 + tile.userData.index * 0.4) * 0.14;
      }

      ball.position.set(
        Math.sin(elapsed * 1.9) * 2.7,
        1.45 + Math.abs(Math.sin(elapsed * 3.8)) * 0.9,
        Math.cos(elapsed * 1.4) * 2.1
      );
    };

    triggerPresetActionFn = () => {
      rippleOriginTime = clock.getElapsedTime();
      rippleStrength = 1.1;
      spawnBurst(new THREE.Vector3(0, 0.8, 0), colors.accent, 18, 4.8);
    };
  };

  function rebuildDiorama(): void {
    while (dioramaGroup.children.length > 0) {
      const child = dioramaGroup.children[0];
      dioramaGroup.remove(child);
      disposeObject3D(child);
    }
    dioramaGroup.scale.set(1, 1, 1);

    switch (currentPreset) {
      case 'dungeon':
        buildDungeonDiorama();
        break;
      case 'vortex':
        buildVortexDiorama();
        break;
      case 'ballistics':
        buildBallisticsDiorama();
        break;
      case 'combat':
        buildCombatDiorama();
        break;
      case 'arcade':
        buildArcadeDiorama();
        break;
    }

    applyWireframeToDiorama();
    onPresetChange?.(currentPreset);
  }

  rebuildDiorama();

  // Pointer Drag Orbit + Click Interaction
  let isDragging = false;
  let dragDistance = 0;
  let lastX = 0;
  let lastY = 0;
  let pulseBoost = 0;

  const onPointerDown = (e: PointerEvent) => {
    isDragging = true;
    dragDistance = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.style.cursor = 'grabbing';
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    dragDistance += Math.hypot(dx, dy);
    lastX = e.clientX;
    lastY = e.clientY;

    targetSpherical.theta -= dx * 0.008;
    targetSpherical.phi = THREE.MathUtils.clamp(
      targetSpherical.phi - dy * 0.006,
      0.35,
      Math.PI * 0.46
    );
  };

  const onPointerUp = () => {
    if (!isDragging) return;
    isDragging = false;
    canvas.style.cursor = 'grab';
    if (dragDistance < 6) {
      pulseBoost = 1;
      triggerPresetActionFn();
    }
  };

  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });

  const resizeObserver = new ResizeObserver(updateSize);
  if (canvas.parentElement) {
    resizeObserver.observe(canvas.parentElement);
  }
  window.addEventListener('resize', updateSize, { passive: true });

  const syncTheme = () => {
    colors = getColors();
    scene.fog = new THREE.FogExp2(colors.bg, 0.022);
    keyLight.color.setHex(colors.accent);
    fillLight.color.setHex(colors.accent2);
    pointLight.color.setHex(colors.warm);
    starMat.color.setHex(colors.accent);
    floorUniforms.uColor1.value.setHex(colors.accent);
    floorUniforms.uColor2.value.setHex(colors.accent2);
    rebuildDiorama();
  };

  const themeObserver = new MutationObserver(syncTheme);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clock = new THREE.Clock();
  let rafId = 0;
  let frameCounter = 0;
  let fpsAccumulator = 0;
  let currentFps = 60;

  const renderFrame = (elapsed: number, dt: number) => {
    if (autoRotate && !isDragging && !reducedMotion) {
      targetSpherical.theta += dt * 0.22;
    }

    currentSpherical.theta += (targetSpherical.theta - currentSpherical.theta) * 0.08;
    currentSpherical.phi += (targetSpherical.phi - currentSpherical.phi) * 0.08;
    currentSpherical.radius += (targetSpherical.radius - currentSpherical.radius) * 0.08;

    camera.position.setFromSpherical(currentSpherical).add(lookTarget);
    camera.lookAt(lookTarget);

    pulseBoost = Math.max(0, pulseBoost - dt * 2.2);
    floorUniforms.uTime.value = elapsed;
    floorUniforms.uPulse.value = pulseBoost;

    starField.rotation.y = elapsed * 0.025;

    updatePresetFn(elapsed, dt);

    // Update burst particles
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const p = burstParticles[i];
      p.life += dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.vel.y -= 6.5 * dt;
      const ratio = 1 - p.life / p.maxLife;
      p.mesh.scale.setScalar(Math.max(ratio, 0.01));
      if (p.mesh.material instanceof THREE.MeshBasicMaterial) {
        p.mesh.material.opacity = Math.max(ratio, 0);
      }
      if (p.life >= p.maxLife) {
        fxGroup.remove(p.mesh);
        disposeObject3D(p.mesh);
        burstParticles.splice(i, 1);
      }
    }

    renderer.render(scene, camera);

    frameCounter++;
    fpsAccumulator += dt;
    if (fpsAccumulator >= 0.45) {
      currentFps = Math.round(frameCounter / fpsAccumulator);
      frameCounter = 0;
      fpsAccumulator = 0;
      onTelemetry?.({
        fps: currentFps,
        triangles: renderer.info.render.triangles,
        calls: renderer.info.render.calls,
        seed: currentSeed,
        preset: currentPreset,
      });
    }
  };

  if (reducedMotion) {
    renderFrame(0.5, 0.016);
  } else {
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (document.hidden) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      renderFrame(clock.getElapsedTime(), dt);
    };
    animate();
  }

  return {
    setPreset: (preset: DioramaPreset) => {
      if (preset === currentPreset) return;
      currentPreset = preset;
      pulseBoost = 0.85;
      rebuildDiorama();
    },
    setWireframe: (enabled: boolean) => {
      wireframeEnabled = enabled;
      applyWireframeToDiorama();
    },
    setAutoRotate: (enabled: boolean) => {
      autoRotate = enabled;
    },
    triggerAction: () => {
      pulseBoost = 1;
      triggerPresetActionFn();
    },
    rerollSeed: () => {
      currentSeed = Math.floor(10000 + Math.random() * 89999);
      pulseBoost = 0.85;
      rebuildDiorama();
    },
    dispose: () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', updateSize);
      disposeObject3D(scene);
      glowTex.dispose();
      renderer.dispose();
    },
  };
}
