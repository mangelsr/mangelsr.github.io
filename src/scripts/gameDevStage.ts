import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { DioramaPreset } from '../data/gamedev';
import {
  createRadialGlowTexture,
  disposeObject3D,
  getScenePalette,
} from './shared/threeTheme';
import { BurstSystem } from './stage/particles';
import type {
  DioramaFactory,
  DioramaInstance,
  GameDevStageController,
  StageOptions,
  StageTelemetry,
} from './stage/types';

export type { GameDevStageController, StageOptions, StageTelemetry };

async function loadDioramaFactory(preset: DioramaPreset): Promise<DioramaFactory> {
  switch (preset) {
    case 'dungeon':
      return (await import('./stage/dioramas/dungeon')).createDungeonDiorama;
    case 'vortex':
      return (await import('./stage/dioramas/vortex')).createVortexDiorama;
    case 'ballistics':
      return (await import('./stage/dioramas/ballistics')).createBallisticsDiorama;
    case 'combat':
      return (await import('./stage/dioramas/combat')).createCombatDiorama;
    case 'arcade':
      return (await import('./stage/dioramas/arcade')).createArcadeDiorama;
  }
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

  let colors = getScenePalette();
  let currentPreset: DioramaPreset = initialPreset;
  let wireframeEnabled = false;
  let autoRotate = true;
  let currentSeed = 42069;
  let isDisposed = false;
  let buildVersion = 0;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(colors.bg, 0.022);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.65;
  roomEnv.dispose();
  pmremGenerator.dispose();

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

  const keyLight = new THREE.DirectionalLight(colors.primary, 1.8);
  keyLight.position.set(8, 12, 8);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(colors.secondary, 1.2);
  fillLight.position.set(-9, 6, -7);
  scene.add(fillLight);

  const pointLight = new THREE.PointLight(colors.warm, 1.4, 24);
  pointLight.position.set(0, 3.5, 0);
  scene.add(pointLight);

  // Custom GLSL holographic floor grid
  const floorUniforms = {
    uTime: { value: 0 },
    uColor1: { value: new THREE.Color(colors.primary) },
    uColor2: { value: new THREE.Color(colors.secondary) },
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
  const glowTex = createRadialGlowTexture(0.75);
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
    color: colors.primary,
    size: 0.24,
    map: glowTex,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);

  // Diorama container & transient particle bursts
  let dioramaGroup = new THREE.Group();
  scene.add(dioramaGroup);

  const bursts = new BurstSystem();
  scene.add(bursts.group);

  let activeDiorama: DioramaInstance | null = null;
  const clock = new THREE.Clock();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rafId = 0;
  let frameCounter = 0;
  let fpsAccumulator = 0;
  let currentFps = 60;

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

  const clearDioramaGroup = () => {
    activeDiorama?.dispose?.();
    activeDiorama = null;
    scene.remove(dioramaGroup);
    disposeObject3D(dioramaGroup);
    dioramaGroup = new THREE.Group();
  };

  const rebuildDiorama = async () => {
    const version = ++buildVersion;
    const presetToBuild = currentPreset;
    const factory = await loadDioramaFactory(presetToBuild);

    if (isDisposed || version !== buildVersion) return;

    const nextGroup = new THREE.Group();
    const nextInstance = await factory({
      group: nextGroup,
      colors,
      seed: currentSeed,
      getElapsedTime: () => clock.getElapsedTime(),
      spawnBurst: (origin, colorHex, count, speed) => bursts.spawn(origin, colorHex, count, speed),
      rerollDungeonSeed: () => {
        currentSeed = Math.floor(10000 + Math.random() * 89999);
        void rebuildDiorama();
      },
    });

    if (isDisposed || version !== buildVersion) {
      nextInstance.dispose?.();
      disposeObject3D(nextGroup);
      return;
    }

    clearDioramaGroup();
    dioramaGroup = nextGroup;
    scene.add(dioramaGroup);
    activeDiorama = nextInstance;

    applyWireframeToDiorama();
    onPresetChange?.(presetToBuild);
    if (reducedMotion) {
      renderFrame(0.5, 0.016);
    }
  };

  void rebuildDiorama();

  // Pointer Drag Orbit + Click Interaction
  let isDragging = false;
  let activePointerId: number | null = null;
  let dragDistance = 0;
  let lastX = 0;
  let lastY = 0;
  let pulseBoost = 0;

  const onPointerDown = (e: PointerEvent) => {
    isDragging = true;
    activePointerId = e.pointerId;
    dragDistance = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.style.cursor = 'grabbing';
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors on synthetic events
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!isDragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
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

  const endPointerDrag = (triggerClick: boolean) => {
    if (!isDragging) return;
    isDragging = false;
    if (activePointerId !== null) {
      try {
        canvas.releasePointerCapture(activePointerId);
      } catch {
        // Ignore if capture already released
      }
      activePointerId = null;
    }
    canvas.style.cursor = 'grab';
    if (triggerClick && dragDistance < 6) {
      pulseBoost = 1;
      activeDiorama?.triggerAction();
    }
  };

  const onPointerUp = () => endPointerDrag(true);
  const onPointerCancel = () => endPointerDrag(false);

  const onKeyDown = (e: KeyboardEvent) => {
    let handled = true;
    switch (e.key) {
      case 'ArrowLeft':
        targetSpherical.theta += 0.24;
        break;
      case 'ArrowRight':
        targetSpherical.theta -= 0.24;
        break;
      case 'ArrowUp':
        targetSpherical.phi = THREE.MathUtils.clamp(
          targetSpherical.phi - 0.16,
          0.35,
          Math.PI * 0.46
        );
        break;
      case 'ArrowDown':
        targetSpherical.phi = THREE.MathUtils.clamp(
          targetSpherical.phi + 0.16,
          0.35,
          Math.PI * 0.46
        );
        break;
      case 'Enter':
      case ' ':
        pulseBoost = 1;
        activeDiorama?.triggerAction();
        break;
      default:
        handled = false;
    }

    if (handled) {
      e.preventDefault();
      if (reducedMotion) {
        currentSpherical.copy(targetSpherical);
        renderFrame(0.5, 0.016);
      }
    }
  };

  const keyboardTarget = canvas.parentElement ?? canvas;
  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', onPointerDown);
  keyboardTarget.addEventListener('keydown', onKeyDown);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  window.addEventListener('pointercancel', onPointerCancel, { passive: true });

  const resizeObserver = new ResizeObserver(updateSize);
  if (canvas.parentElement) {
    resizeObserver.observe(canvas.parentElement);
  }
  window.addEventListener('resize', updateSize, { passive: true });

  const syncTheme = () => {
    colors = getScenePalette();
    scene.fog = new THREE.FogExp2(colors.bg, 0.022);
    keyLight.color.setHex(colors.primary);
    fillLight.color.setHex(colors.secondary);
    pointLight.color.setHex(colors.warm);
    starMat.color.setHex(colors.primary);
    floorUniforms.uColor1.value.setHex(colors.primary);
    floorUniforms.uColor2.value.setHex(colors.secondary);
    void rebuildDiorama();
  };

  const themeObserver = new MutationObserver(syncTheme);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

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

    activeDiorama?.update(elapsed, dt);
    bursts.update(dt);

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
      void rebuildDiorama();
    },
    setWireframe: (enabled: boolean) => {
      wireframeEnabled = enabled;
      applyWireframeToDiorama();
      if (reducedMotion) {
        renderFrame(0.5, 0.016);
      }
    },
    setAutoRotate: (enabled: boolean) => {
      autoRotate = enabled;
    },
    triggerAction: () => {
      pulseBoost = 1;
      activeDiorama?.triggerAction();
      if (reducedMotion) {
        renderFrame(0.5, 0.016);
      }
    },
    rerollSeed: () => {
      currentSeed = Math.floor(10000 + Math.random() * 89999);
      pulseBoost = 0.85;
      void rebuildDiorama();
    },
    dispose: () => {
      isDisposed = true;
      buildVersion++;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      keyboardTarget.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      window.removeEventListener('resize', updateSize);
      clearDioramaGroup();
      bursts.dispose();
      disposeObject3D(scene);
      envTarget.dispose();
      glowTex.dispose();
      renderer.dispose();
    },
  };
}
