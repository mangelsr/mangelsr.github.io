import * as THREE from 'three';
import {
  applyPaletteToObject,
  createPaletteMaterial,
  extractInstancedPart,
  loadDioramaModel,
} from '../assetLoader';
import type { DioramaContext, DioramaInstance } from '../types';

export async function createArcadeDiorama(ctx: DioramaContext): Promise<DioramaInstance> {
  const { group, colors, getElapsedTime, spawnBurst } = ctx;
  const gltf = await loadDioramaModel('/models/dioramas/arcade.glb');

  const tiles: THREE.Mesh[] = [];
  const cols = 6;
  const rows = 4;
  const tilePart = extractInstancedPart(gltf, 'Arcade_Tile', colors, 'Mat_Primary');
  const matPrimary = tilePart.material;
  const matSecondary = createPaletteMaterial('Mat_Secondary', colors);

  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const tile = new THREE.Mesh(
        tilePart.geometry,
        (c + r) % 2 === 0 ? matPrimary : matSecondary
      );
      tile.userData.sharedGeometry = true;
      tile.userData.sharedMaterial = true;
      tile.position.set((c - (cols - 1) / 2) * 1.15, 0.4, (r - (rows - 1) / 2) * 1.45);
      tile.userData.baseDist = Math.hypot(tile.position.x, tile.position.z);
      tile.userData.index = c + r;
      group.add(tile);
      tiles.push(tile);
    }
  }

  // Floating 3D cards orbiting over the shader tile matrix
  const cardTemplate = gltf.scene.getObjectByName('Arcade_Card');
  const cards: { obj: THREE.Object3D; angleOffset: number; radius: number; baseY: number }[] = [];
  if (cardTemplate) {
    const cardConfigs = [
      { angleOffset: 0, radius: 2.35, baseY: 1.85 },
      { angleOffset: (Math.PI * 2) / 3, radius: 2.35, baseY: 2.05 },
      { angleOffset: (Math.PI * 4) / 3, radius: 2.35, baseY: 1.75 },
    ];
    for (const cfg of cardConfigs) {
      const card = cardTemplate.clone(true);
      card.position.set(0, 0, 0);
      applyPaletteToObject(card, colors);
      group.add(card);
      cards.push({ obj: card, ...cfg });
    }
  }

  const orbPart = extractInstancedPart(gltf, 'Arcade_Orb', colors, 'Mat_Warm');
  orbPart.material.dispose();
  const ballMat = new THREE.MeshBasicMaterial({ color: colors.warm });
  const ball = new THREE.Mesh(orbPart.geometry, ballMat);
  ball.userData.allowWireframe = false;
  ball.userData.sharedGeometry = true;
  group.add(ball);

  let rippleOriginTime = -10;
  let rippleStrength = 0;
  let cardSpinBoost = 0;

  return {
    update: (elapsed, dt) => {
      rippleStrength = Math.max(0, rippleStrength - dt * 1.1);
      cardSpinBoost = Math.max(0, cardSpinBoost - dt * 4.5);

      for (const tile of tiles) {
        const dist = tile.userData.baseDist as number;
        const idx = tile.userData.index as number;
        const wave = Math.sin(dist * 1.1 - elapsed * 3.0) * 0.24;
        const ripple =
          rippleStrength * Math.sin(dist * 2.2 - (elapsed - rippleOriginTime) * 9.0) * 0.75;
        tile.position.y = 0.35 + wave + ripple;
        tile.rotation.x = Math.sin(elapsed * 1.8 + idx * 0.4) * 0.14;
      }

      for (const c of cards) {
        const a = elapsed * 0.65 + c.angleOffset;
        c.obj.position.set(
          Math.cos(a) * c.radius,
          c.baseY + Math.sin(elapsed * 2.1 + c.angleOffset) * 0.18,
          Math.sin(a) * (c.radius * 0.72)
        );
        c.obj.rotation.y = -a + Math.PI / 2 + cardSpinBoost * Math.PI;
        c.obj.rotation.z = Math.sin(elapsed * 1.4 + c.angleOffset) * 0.12;
      }

      ball.position.set(
        Math.sin(elapsed * 1.9) * 2.7,
        1.45 + Math.abs(Math.sin(elapsed * 3.8)) * 0.9,
        Math.cos(elapsed * 1.4) * 2.1
      );
      ball.rotation.y = elapsed * 2.2;
    },
    triggerAction: () => {
      rippleOriginTime = getElapsedTime();
      rippleStrength = 1.1;
      cardSpinBoost = 1.0;
      spawnBurst(new THREE.Vector3(0, 0.8, 0), colors.primary, 18, 4.8);
    },
    dispose: () => {
      matPrimary.dispose();
      matSecondary.dispose();
    },
  };
}
