import * as THREE from 'three';

interface ThemePalette {
  fog: number;
  primary: number;
  secondary: number;
  particlePrimary: number;
  particleSecondary: number;
  wireOpacity: number;
  gridOpacity: number;
  particleOpacity: number;
}

const DARK_PALETTE: ThemePalette = {
  fog: 0x050814,
  primary: 0x38bdf8,
  secondary: 0x818cf8,
  particlePrimary: 0x7dd3fc,
  particleSecondary: 0xa5b4fc,
  wireOpacity: 0.24,
  gridOpacity: 0.14,
  particleOpacity: 0.78,
};

const LIGHT_PALETTE: ThemePalette = {
  fog: 0xf4f7fb,
  primary: 0x0284c7,
  secondary: 0x4f46e5,
  particlePrimary: 0x0ea5e9,
  particleSecondary: 0x6366f1,
  wireOpacity: 0.18,
  gridOpacity: 0.11,
  particleOpacity: 0.45,
};

function createCircleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.35, 'rgba(255, 255, 255, 0.7)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export function initThreeBackground(canvas: HTMLCanvasElement): () => void {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    // WebGL unavailable; keep CSS gradient fallback cleanly.
    return () => {};
  }

  const getPalette = (): ThemePalette =>
    document.documentElement.dataset.theme === 'light' ? LIGHT_PALETTE : DARK_PALETTE;

  let palette = getPalette();

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(palette.fog, 0.032);

  const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / Math.max(window.innerHeight, 1),
    0.1,
    120
  );
  camera.position.set(0, 1.2, 16);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  // 1. Focal Geodesic Core + Outer Orbital Ring (positioned subtly right-of-center)
  const coreGroup = new THREE.Group();
  coreGroup.position.set(window.innerWidth >= 900 ? 5.2 : 0, 1.4, -2);
  rootGroup.add(coreGroup);

  const innerGeo = new THREE.IcosahedronGeometry(2.6, 1);
  const innerWire = new THREE.WireframeGeometry(innerGeo);
  const innerMat = new THREE.LineBasicMaterial({
    color: palette.primary,
    transparent: true,
    opacity: palette.wireOpacity,
  });
  const innerMesh = new THREE.LineSegments(innerWire, innerMat);
  coreGroup.add(innerMesh);

  const outerGeo = new THREE.OctahedronGeometry(3.8, 1);
  const outerWire = new THREE.WireframeGeometry(outerGeo);
  const outerMat = new THREE.LineBasicMaterial({
    color: palette.secondary,
    transparent: true,
    opacity: palette.wireOpacity * 0.65,
  });
  const outerMesh = new THREE.LineSegments(outerWire, outerMat);
  coreGroup.add(outerMesh);

  const ringGeo = new THREE.TorusGeometry(4.8, 0.018, 8, 96);
  const ringMat = new THREE.MeshBasicMaterial({
    color: palette.primary,
    transparent: true,
    opacity: palette.wireOpacity * 0.9,
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = Math.PI * 0.36;
  ringMesh.rotation.y = Math.PI * 0.14;
  coreGroup.add(ringMesh);

  // Vertex nodes on the inner icosahedron
  const circleTex = createCircleTexture();
  const corePointsMat = new THREE.PointsMaterial({
    color: palette.particlePrimary,
    size: 0.22,
    map: circleTex,
    transparent: true,
    opacity: palette.particleOpacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const corePoints = new THREE.Points(innerGeo, corePointsMat);
  coreGroup.add(corePoints);

  // 2. Undulating Data Wave Grid below
  const waveWidth = 44;
  const waveDepth = 26;
  const waveSegX = 48;
  const waveSegZ = 28;
  const waveGeo = new THREE.PlaneGeometry(waveWidth, waveDepth, waveSegX, waveSegZ);
  waveGeo.rotateX(-Math.PI / 2);

  const waveBaseY = new Float32Array(waveGeo.attributes.position.count);
  const posAttr = waveGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    waveBaseY[i] = posAttr.getY(i);
  }

  const waveMat = new THREE.PointsMaterial({
    color: palette.secondary,
    size: 0.13,
    map: circleTex,
    transparent: true,
    opacity: palette.gridOpacity * 2.4,
    depthWrite: false,
  });
  const wavePoints = new THREE.Points(waveGeo, waveMat);
  wavePoints.position.set(0, -5.2, -4);
  rootGroup.add(wavePoints);

  // 3. Ambient 3D Star / Neural Particle Field
  const particleCount = window.innerWidth < 768 ? 160 : 320;
  const particlePositions = new Float32Array(particleCount * 3);
  const particleColors = new Float32Array(particleCount * 3);
  const c1 = new THREE.Color(palette.particlePrimary);
  const c2 = new THREE.Color(palette.particleSecondary);

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    particlePositions[i3] = (Math.random() - 0.5) * 42;
    particlePositions[i3 + 1] = (Math.random() - 0.5) * 28;
    particlePositions[i3 + 2] = (Math.random() - 0.5) * 24 - 4;

    const mixed = c1.clone().lerp(c2, Math.random());
    particleColors[i3] = mixed.r;
    particleColors[i3 + 1] = mixed.g;
    particleColors[i3 + 2] = mixed.b;
  }

  const fieldGeo = new THREE.BufferGeometry();
  fieldGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  fieldGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

  const fieldMat = new THREE.PointsMaterial({
    size: 0.24,
    map: circleTex,
    vertexColors: true,
    transparent: true,
    opacity: palette.particleOpacity,
    depthWrite: false,
  });
  const particleField = new THREE.Points(fieldGeo, fieldMat);
  rootGroup.add(particleField);

  // Interaction & Scroll State
  let targetMouseX = 0;
  let targetMouseY = 0;
  let mouseX = 0;
  let mouseY = 0;
  let scrollProgress = 0;

  const updateScroll = () => {
    const docHeight = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    scrollProgress = Math.min(Math.max(window.scrollY / docHeight, 0), 1);
  };

  const onPointerMove = (e: PointerEvent) => {
    targetMouseX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
    targetMouseY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
  };

  const onResize = () => {
    const width = window.innerWidth;
    const height = Math.max(window.innerHeight, 1);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    coreGroup.position.x = width >= 900 ? 5.2 : 0;
  };

  const syncTheme = () => {
    palette = getPalette();
    scene.fog = new THREE.FogExp2(palette.fog, 0.032);
    innerMat.color.setHex(palette.primary);
    innerMat.opacity = palette.wireOpacity;
    outerMat.color.setHex(palette.secondary);
    outerMat.opacity = palette.wireOpacity * 0.65;
    ringMat.color.setHex(palette.primary);
    ringMat.opacity = palette.wireOpacity * 0.9;
    corePointsMat.color.setHex(palette.particlePrimary);
    corePointsMat.opacity = palette.particleOpacity;
    waveMat.color.setHex(palette.secondary);
    waveMat.opacity = palette.gridOpacity * 2.4;
    fieldMat.opacity = palette.particleOpacity;

    const nextC1 = new THREE.Color(palette.particlePrimary);
    const nextC2 = new THREE.Color(palette.particleSecondary);
    const colAttr = fieldGeo.attributes.color as THREE.BufferAttribute;
    for (let i = 0; i < particleCount; i++) {
      const mixed = nextC1.clone().lerp(nextC2, (i % 10) / 10);
      colAttr.setXYZ(i, mixed.r, mixed.g, mixed.b);
    }
    colAttr.needsUpdate = true;
  };

  const themeObserver = new MutationObserver(syncTheme);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('scroll', updateScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  updateScroll();

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clock = new THREE.Clock();
  let rafId = 0;

  const renderFrame = (elapsed: number) => {
    mouseX += (targetMouseX - mouseX) * 0.04;
    mouseY += (targetMouseY - mouseY) * 0.04;

    // Subtle rotation & scroll choreography
    innerMesh.rotation.y = elapsed * 0.14 + scrollProgress * 2.4;
    innerMesh.rotation.x = elapsed * 0.08 + mouseY * 0.25;
    corePoints.rotation.copy(innerMesh.rotation);

    outerMesh.rotation.y = -elapsed * 0.09 - scrollProgress * 1.6;
    outerMesh.rotation.z = elapsed * 0.06;

    ringMesh.rotation.z = elapsed * 0.12;
    ringMesh.rotation.y = Math.PI * 0.14 + mouseX * 0.2;

    coreGroup.position.y = 1.4 - scrollProgress * 3.8;
    coreGroup.position.z = -2 - scrollProgress * 4.5;

    // Wave grid animation
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const wave =
        Math.sin(x * 0.28 + elapsed * 0.85) * 0.45 +
        Math.cos(z * 0.35 + elapsed * 0.65) * 0.35;
      posAttr.setY(i, waveBaseY[i] + wave);
    }
    posAttr.needsUpdate = true;

    particleField.rotation.y = elapsed * 0.02 + mouseX * 0.08;
    particleField.rotation.x = mouseY * 0.05;

    camera.position.x = mouseX * 0.85;
    camera.position.y = 1.2 - mouseY * 0.55 - scrollProgress * 1.4;
    camera.lookAt(0, -scrollProgress * 1.2, -3);

    renderer.render(scene, camera);
  };

  if (reducedMotion) {
    renderFrame(0);
  } else {
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (document.hidden) return;
      renderFrame(clock.getElapsedTime());
    };
    animate();
  }

  return () => {
    window.cancelAnimationFrame(rafId);
    themeObserver.disconnect();
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('scroll', updateScroll);
    window.removeEventListener('resize', onResize);
    innerGeo.dispose();
    innerWire.dispose();
    innerMat.dispose();
    outerGeo.dispose();
    outerWire.dispose();
    outerMat.dispose();
    ringGeo.dispose();
    ringMat.dispose();
    corePointsMat.dispose();
    waveGeo.dispose();
    waveMat.dispose();
    fieldGeo.dispose();
    fieldMat.dispose();
    circleTex.dispose();
    renderer.dispose();
  };
}
