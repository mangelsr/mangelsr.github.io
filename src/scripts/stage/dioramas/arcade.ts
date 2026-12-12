import * as THREE from 'three';
import type { DioramaContext, DioramaInstance } from '../types';

export function createArcadeDiorama(ctx: DioramaContext): DioramaInstance {
  const { group, colors, getElapsedTime, spawnBurst } = ctx;

  const tiles: THREE.Mesh[] = [];
  const cols = 6;
  const rows = 4;
  const tileGeo = new THREE.BoxGeometry(0.86, 0.22, 1.18);
  const matPrimary = new THREE.MeshStandardMaterial({
    color: colors.surface,
    emissive: colors.primary,
    emissiveIntensity: 0.32,
    roughness: 0.25,
    metalness: 0.5,
  });
  const matSecondary = new THREE.MeshStandardMaterial({
    color: colors.surface,
    emissive: colors.secondary,
    emissiveIntensity: 0.32,
    roughness: 0.25,
    metalness: 0.5,
  });

  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const tile = new THREE.Mesh(tileGeo, (c + r) % 2 === 0 ? matPrimary : matSecondary);
      tile.position.set((c - (cols - 1) / 2) * 1.15, 0.4, (r - (rows - 1) / 2) * 1.45);
      tile.userData.baseDist = Math.hypot(tile.position.x, tile.position.z);
      tile.userData.index = c + r;
      group.add(tile);
      tiles.push(tile);
    }
  }

  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 16, 16),
    new THREE.MeshBasicMaterial({ color: colors.warm })
  );
  ball.userData.allowWireframe = false;
  group.add(ball);

  let rippleOriginTime = -10;
  let rippleStrength = 0;

  return {
    update: (elapsed, dt) => {
      rippleStrength = Math.max(0, rippleStrength - dt * 1.1);
      for (const tile of tiles) {
        const dist = tile.userData.baseDist as number;
        const idx = tile.userData.index as number;
        const wave = Math.sin(dist * 1.1 - elapsed * 3.0) * 0.24;
        const ripple =
          rippleStrength * Math.sin(dist * 2.2 - (elapsed - rippleOriginTime) * 9.0) * 0.75;
        tile.position.y = 0.35 + wave + ripple;
        tile.rotation.x = Math.sin(elapsed * 1.8 + idx * 0.4) * 0.14;
      }

      ball.position.set(
        Math.sin(elapsed * 1.9) * 2.7,
        1.45 + Math.abs(Math.sin(elapsed * 3.8)) * 0.9,
        Math.cos(elapsed * 1.4) * 2.1
      );
    },
    triggerAction: () => {
      rippleOriginTime = getElapsedTime();
      rippleStrength = 1.1;
      spawnBurst(new THREE.Vector3(0, 0.8, 0), colors.primary, 18, 4.8);
    },
  };
}
