import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { SceneThemePalette } from '../shared/threeTheme';

const loader = new GLTFLoader();
const gltfCache = new Map<string, Promise<GLTF>>();

/**
 * Loads and caches a GLB diorama asset so theme switches and seed rerolls do not re-fetch it.
 */
export function loadDioramaModel(path: string): Promise<GLTF> {
  const existing = gltfCache.get(path);
  if (existing) {
    return existing;
  }

  const pending = loader.loadAsync(path).catch((err) => {
    gltfCache.delete(path);
    throw err;
  });
  gltfCache.set(path, pending);
  return pending;
}

/**
 * Maps semantic Blender material names onto the active theme palette.
 */
export function createPaletteMaterial(
  name: string,
  colors: SceneThemePalette
): THREE.Material {
  const cleanName = name.replace(/\.\d+$/, '');

  switch (cleanName) {
    case 'Mat_Primary':
      return new THREE.MeshStandardMaterial({
        color: colors.primary,
        emissive: colors.primary,
        emissiveIntensity: 0.34,
        metalness: 0.55,
        roughness: 0.26,
      });
    case 'Mat_Secondary':
      return new THREE.MeshStandardMaterial({
        color: colors.secondary,
        emissive: colors.secondary,
        emissiveIntensity: 0.3,
        metalness: 0.55,
        roughness: 0.28,
      });
    case 'Mat_Warm':
      return new THREE.MeshStandardMaterial({
        color: colors.warm,
        emissive: colors.warm,
        emissiveIntensity: 0.42,
        metalness: 0.42,
        roughness: 0.26,
      });
    case 'Mat_Emerald':
      return new THREE.MeshStandardMaterial({
        color: colors.emerald,
        emissive: colors.emerald,
        emissiveIntensity: 0.42,
        metalness: 0.42,
        roughness: 0.26,
      });
    case 'Mat_SurfaceWarm':
      return new THREE.MeshStandardMaterial({
        color: colors.surface,
        emissive: colors.warm,
        emissiveIntensity: 0.14,
        metalness: 0.32,
        roughness: 0.65,
      });
    case 'Mat_SurfaceSecondary':
      return new THREE.MeshStandardMaterial({
        color: colors.surface,
        emissive: colors.secondary,
        emissiveIntensity: 0.14,
        metalness: 0.38,
        roughness: 0.58,
      });
    case 'Mat_Cockpit':
      return new THREE.MeshStandardMaterial({
        color: colors.primary,
        emissive: colors.primary,
        emissiveIntensity: 0.55,
        metalness: 0.85,
        roughness: 0.12,
      });
    case 'Mat_FlameWarm':
      return new THREE.MeshBasicMaterial({
        color: colors.warm,
        transparent: true,
        opacity: 0.86,
      });
    case 'Mat_Surface':
    default:
      return new THREE.MeshStandardMaterial({
        color: colors.surface,
        emissive: colors.primary,
        emissiveIntensity: 0.12,
        metalness: 0.48,
        roughness: 0.38,
      });
  }
}

/**
 * Clones a loaded GLTF scene, marks geometries as cached, and applies theme-aware materials.
 */
export function instantiateModel(gltf: GLTF, colors: SceneThemePalette): THREE.Group {
  const root = gltf.scene.clone(true);
  applyPaletteToObject(root, colors);
  return root;
}

/**
 * Marks cached geometries and binds cloned theme materials on an instantiated model subtree.
 */
export function applyPaletteToObject(root: THREE.Object3D, colors: SceneThemePalette): void {
  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.userData.sharedGeometry = true;

    const applyMat = (src: THREE.Material): THREE.Material => {
      const cleanName = (src.name || '').replace(/\.\d+$/, '');
      if (cleanName === 'Mat_FlameWarm') {
        child.userData.allowWireframe = false;
      }
      if (cleanName.startsWith('Mat_')) {
        return createPaletteMaterial(cleanName, colors);
      }
      return src.clone();
    };

    if (Array.isArray(child.material)) {
      child.material = child.material.map(applyMat);
    } else if (child.material) {
      child.material = applyMat(child.material);
    }
  });
}

/**
 * Finds a named single-mesh template inside a GLTF scene and returns its geometry and styled material.
 */
export function extractInstancedPart(
  gltf: GLTF,
  objectName: string,
  colors: SceneThemePalette,
  materialOverrideName?: string
): { geometry: THREE.BufferGeometry; material: THREE.Material } {
  const target = gltf.scene.getObjectByName(objectName);
  let mesh: THREE.Mesh | null = null;
  if (target instanceof THREE.Mesh) {
    mesh = target;
  } else if (target) {
    target.traverse((c) => {
      if (!mesh && c instanceof THREE.Mesh) mesh = c;
    });
  }
  if (!mesh) {
    throw new Error(`Missing mesh "${objectName}" in GLTF asset`);
  }

  const rawMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
  const matName = materialOverrideName ?? rawMat?.name ?? 'Mat_Surface';
  const material = createPaletteMaterial(matName, colors);

  return {
    geometry: mesh.geometry,
    material,
  };
}
