import * as THREE from 'three';
import {
  createRadialGlowTexture,
  disposeObject3D,
  getScenePalette,
} from './shared/threeTheme';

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

  let palette = getScenePalette();

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(palette.bg, 0.032);

  const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / Math.max(window.innerHeight, 1),
    0.1,
    120
  );
  camera.position.set(0, 1.2, 16);

  const getPixelRatio = () => Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(getPixelRatio());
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
  const circleTex = createRadialGlowTexture(0.7);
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

  // 2. GPU-driven Undulating Data Wave Grid below
  const waveGeo = new THREE.PlaneGeometry(44, 26, 48, 28);
  waveGeo.rotateX(-Math.PI / 2);

  const waveUniforms = {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color(palette.secondary) },
    uOpacity: { value: palette.gridOpacity * 2.4 },
    uSize: { value: 0.13 },
    uPixelRatio: { value: getPixelRatio() },
    uHalfHeight: { value: Math.max(window.innerHeight, 1) * 0.5 },
  };

  const waveMat = new THREE.ShaderMaterial({
    uniforms: waveUniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float uTime;
      uniform float uSize;
      uniform float uPixelRatio;
      uniform float uHalfHeight;
      void main() {
        vec3 pos = position;
        pos.y += sin(pos.x * 0.28 + uTime * 0.85) * 0.45
               + cos(pos.z * 0.35 + uTime * 0.65) * 0.35;
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = (uSize * uPixelRatio) * (uHalfHeight / max(-mvPosition.z, 0.1));
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        if (dist > 0.5) discard;
        float alpha = smoothstep(0.5, 0.08, dist) * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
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
  const scratchColor = new THREE.Color();

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    particlePositions[i3] = (Math.random() - 0.5) * 42;
    particlePositions[i3 + 1] = (Math.random() - 0.5) * 28;
    particlePositions[i3 + 2] = (Math.random() - 0.5) * 24 - 4;

    scratchColor.copy(c1).lerp(c2, Math.random());
    particleColors[i3] = scratchColor.r;
    particleColors[i3 + 1] = scratchColor.g;
    particleColors[i3 + 2] = scratchColor.b;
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
    const pr = getPixelRatio();
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(pr);
    renderer.setSize(width, height, false);
    waveUniforms.uPixelRatio.value = pr;
    waveUniforms.uHalfHeight.value = height * 0.5;
    coreGroup.position.x = width >= 900 ? 5.2 : 0;
  };

  const syncTheme = () => {
    palette = getScenePalette();
    scene.fog = new THREE.FogExp2(palette.bg, 0.032);
    innerMat.color.setHex(palette.primary);
    innerMat.opacity = palette.wireOpacity;
    outerMat.color.setHex(palette.secondary);
    outerMat.opacity = palette.wireOpacity * 0.65;
    ringMat.color.setHex(palette.primary);
    ringMat.opacity = palette.wireOpacity * 0.9;
    corePointsMat.color.setHex(palette.particlePrimary);
    corePointsMat.opacity = palette.particleOpacity;
    waveUniforms.uColor.value.setHex(palette.secondary);
    waveUniforms.uOpacity.value = palette.gridOpacity * 2.4;
    fieldMat.opacity = palette.particleOpacity;

    c1.setHex(palette.particlePrimary);
    c2.setHex(palette.particleSecondary);
    const colAttr = fieldGeo.attributes.color as THREE.BufferAttribute;
    for (let i = 0; i < particleCount; i++) {
      scratchColor.copy(c1).lerp(c2, (i % 10) / 10);
      colAttr.setXYZ(i, scratchColor.r, scratchColor.g, scratchColor.b);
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

    waveUniforms.uTime.value = elapsed;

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
    disposeObject3D(scene);
    circleTex.dispose();
    renderer.dispose();
  };
}
