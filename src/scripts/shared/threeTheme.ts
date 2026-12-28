import * as THREE from 'three';

export interface SceneThemePalette {
  bg: number;
  primary: number;
  secondary: number;
  particlePrimary: number;
  particleSecondary: number;
  warm: number;
  emerald: number;
  surface: number;
  wireOpacity: number;
  gridOpacity: number;
  particleOpacity: number;
}

export const DARK_SCENE_PALETTE: SceneThemePalette = {
  bg: 0x050814,
  primary: 0x38bdf8,
  secondary: 0x818cf8,
  particlePrimary: 0x7dd3fc,
  particleSecondary: 0xa5b4fc,
  warm: 0xf59e0b,
  emerald: 0x34d399,
  surface: 0x0f172a,
  wireOpacity: 0.24,
  gridOpacity: 0.14,
  particleOpacity: 0.78,
};

export const LIGHT_SCENE_PALETTE: SceneThemePalette = {
  bg: 0xf4f7fb,
  primary: 0x0284c7,
  secondary: 0x4f46e5,
  particlePrimary: 0x0ea5e9,
  particleSecondary: 0x6366f1,
  warm: 0xd97706,
  emerald: 0x059669,
  surface: 0xdbeafe,
  wireOpacity: 0.18,
  gridOpacity: 0.11,
  particleOpacity: 0.45,
};

export function isLightTheme(): boolean {
  return document.documentElement.dataset.theme === 'light';
}

export function getScenePalette(): SceneThemePalette {
  return isLightTheme() ? LIGHT_SCENE_PALETTE : DARK_SCENE_PALETTE;
}

export function createRadialGlowTexture(midAlpha = 0.72): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const half = size / 2;
    const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.32, `rgba(255, 255, 255, ${midAlpha})`);
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((child) => {
    if (
      child instanceof THREE.Mesh ||
      child instanceof THREE.Line ||
      child instanceof THREE.Points
    ) {
      if (child.userData.sharedGeometry !== true) {
        child.geometry?.dispose();
      }
      if (child.userData.sharedMaterial !== true) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        for (const mat of mats) {
          mat?.dispose();
        }
      }
    }
  });
}
