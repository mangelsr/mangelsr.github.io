import * as THREE from 'three';
import { disposeObject3D } from '../../shared/threeTheme';
import { mulberry32 } from '../prng';
import type { DioramaContext, DioramaInstance } from '../types';

export function createBallisticsDiorama(ctx: DioramaContext): DioramaInstance {
  const { group, colors, seed, spawnBurst } = ctx;
  const rand = mulberry32(seed);

  for (let x = -4; x <= 4; x++) {
    for (let z = -3; z <= 3; z++) {
      if (Math.hypot(x, z) > 4.6) continue;
      const h = 0.2 + Math.abs(Math.sin(x * 0.6 + z * 0.4 + rand() * 0.2)) * 0.7;
      const tile = new THREE.Mesh(
        new THREE.BoxGeometry(0.88, h, 0.88),
        new THREE.MeshStandardMaterial({
          color: colors.surface,
          emissive: colors.secondary,
          emissiveIntensity: 0.12,
          roughness: 0.6,
        })
      );
      tile.position.set(x * 0.95, -1.5 + h / 2, z * 0.95);
      group.add(tile);
    }
  }

  const turretPos = new THREE.Vector3(-2.8, -0.55, 0.4);
  const muzzleOrigin = turretPos.clone().add(new THREE.Vector3(0.7, 0.85, 0));
  const impactOffset = new THREE.Vector3();

  const tankGroup = new THREE.Group();
  tankGroup.position.copy(turretPos);
  group.add(tankGroup);

  tankGroup.add(
    new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.45, 0.9),
      new THREE.MeshStandardMaterial({
        color: colors.primary,
        emissive: colors.primary,
        emissiveIntensity: 0.25,
        metalness: 0.5,
      })
    )
  );

  const headPivot = new THREE.Group();
  headPivot.position.y = 0.35;
  tankGroup.add(headPivot);

  headPivot.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 14, 10),
      new THREE.MeshStandardMaterial({ color: colors.secondary, metalness: 0.6 })
    )
  );

  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.1, 1.25, 10),
    new THREE.MeshStandardMaterial({
      color: colors.warm,
      emissive: colors.warm,
      emissiveIntensity: 0.25,
    })
  );
  barrel.rotation.z = -Math.PI * 0.3;
  barrel.position.set(0.55, 0.32, 0);
  headPivot.add(barrel);

  const targetPos = new THREE.Vector3(2.8, -0.7, -0.4);
  const targetRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.6, 0.05, 8, 32),
    new THREE.MeshBasicMaterial({ color: colors.warm })
  );
  targetRing.rotation.x = Math.PI / 2;
  targetRing.position.copy(targetPos);
  group.add(targetRing);

  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 12),
    new THREE.MeshBasicMaterial({ color: colors.warm })
  );
  shell.userData.allowWireframe = false;
  group.add(shell);

  let arcLine: THREE.Line | null = null;
  const arcMat = new THREE.LineBasicMaterial({
    color: colors.warm,
    transparent: true,
    opacity: 0.65,
  });

  const rebuildArc = () => {
    if (arcLine) {
      group.remove(arcLine);
      disposeObject3D(arcLine);
    }
    const pts: THREE.Vector3[] = [];
    const peak = 2.9;
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      const p = new THREE.Vector3().lerpVectors(muzzleOrigin, targetPos, t);
      p.y += Math.sin(t * Math.PI) * peak;
      pts.push(p);
    }
    arcLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), arcMat);
    group.add(arcLine);
  };
  rebuildArc();

  let flightT = 0;

  return {
    update: (elapsed, dt) => {
      flightT += dt * 0.72;
      if (flightT >= 1) {
        flightT = 0;
        impactOffset.copy(targetPos);
        impactOffset.y += 0.2;
        spawnBurst(impactOffset, colors.warm, 14, 4.0);
      }
      shell.position.lerpVectors(muzzleOrigin, targetPos, flightT);
      shell.position.y += Math.sin(flightT * Math.PI) * 2.9;

      targetRing.scale.setScalar(0.9 + Math.sin(elapsed * 5) * 0.14);
      headPivot.rotation.y = Math.atan2(-(targetPos.z - turretPos.z), targetPos.x - turretPos.x);
    },
    triggerAction: () => {
      targetPos.set(1.5 + Math.random() * 2.2, -0.7, (Math.random() - 0.5) * 3.8);
      targetRing.position.copy(targetPos);
      rebuildArc();
      flightT = 0;
      spawnBurst(muzzleOrigin, colors.primary, 10, 3.0);
    },
  };
}
