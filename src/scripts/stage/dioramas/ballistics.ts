import * as THREE from 'three';
import { disposeObject3D } from '../../shared/threeTheme';
import {
  applyPaletteToObject,
  extractInstancedPart,
  loadDioramaModel,
} from '../assetLoader';
import { mulberry32 } from '../prng';
import type { DioramaContext, DioramaInstance } from '../types';

export async function createBallisticsDiorama(ctx: DioramaContext): Promise<DioramaInstance> {
  const { group, colors, seed, spawnBurst } = ctx;
  const rand = mulberry32(seed);
  const gltf = await loadDioramaModel('/models/dioramas/ballistics.glb');

  // Instanced procedural terrain columns
  const colPart = extractInstancedPart(gltf, 'Terrain_Column', colors, 'Mat_SurfaceSecondary');
  const tileEntries: { x: number; z: number; h: number }[] = [];
  for (let x = -4; x <= 4; x++) {
    for (let z = -3; z <= 3; z++) {
      if (Math.hypot(x, z) > 4.6) continue;
      const h = 0.25 + Math.abs(Math.sin(x * 0.6 + z * 0.4 + rand() * 0.2)) * 0.7;
      tileEntries.push({ x, z, h });
    }
  }

  const terrainMesh = new THREE.InstancedMesh(
    colPart.geometry,
    colPart.material,
    tileEntries.length
  );
  terrainMesh.userData.sharedGeometry = true;
  const dummy = new THREE.Object3D();
  tileEntries.forEach((entry, idx) => {
    dummy.position.set(entry.x * 0.95, -1.5, entry.z * 0.95);
    dummy.scale.set(1, entry.h, 1);
    dummy.updateMatrix();
    terrainMesh.setMatrixAt(idx, dummy.matrix);
  });
  terrainMesh.instanceMatrix.needsUpdate = true;
  group.add(terrainMesh);

  const turretPos = new THREE.Vector3(-2.8, -0.55, 0.4);
  const muzzleOrigin = turretPos.clone().add(new THREE.Vector3(0.75, 0.85, 0));
  const impactOffset = new THREE.Vector3();

  const tankGroup = new THREE.Group();
  tankGroup.position.copy(turretPos);
  group.add(tankGroup);

  const tankTemplate = gltf.scene.getObjectByName('Tank_Root');
  let headPivot: THREE.Object3D | undefined;
  let barrelPivot: THREE.Object3D | undefined;

  if (tankTemplate) {
    const tankModel = tankTemplate.clone(true);
    applyPaletteToObject(tankModel, colors);
    tankGroup.add(tankModel);
    headPivot = tankModel.getObjectByName('Tank_TurretPivot');
    barrelPivot = tankModel.getObjectByName('Tank_BarrelPivot');
  }

  const barrelBaseX = barrelPivot?.position.x ?? 0.34;
  let recoilOffset = 0;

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
        recoilOffset = 0.16;
        impactOffset.copy(targetPos);
        impactOffset.y += 0.2;
        spawnBurst(impactOffset, colors.warm, 14, 4.0);
      }
      shell.position.lerpVectors(muzzleOrigin, targetPos, flightT);
      shell.position.y += Math.sin(flightT * Math.PI) * 2.9;

      targetRing.scale.setScalar(0.9 + Math.sin(elapsed * 5) * 0.14);
      if (headPivot) {
        headPivot.rotation.y = Math.atan2(-(targetPos.z - turretPos.z), targetPos.x - turretPos.x);
      }
      if (barrelPivot) {
        recoilOffset = Math.max(0, recoilOffset - dt * 0.75);
        barrelPivot.position.x = barrelBaseX - recoilOffset;
      }
    },
    triggerAction: () => {
      targetPos.set(1.5 + Math.random() * 2.2, -0.7, (Math.random() - 0.5) * 3.8);
      targetRing.position.copy(targetPos);
      rebuildArc();
      flightT = 0;
      recoilOffset = 0.22;
      spawnBurst(muzzleOrigin, colors.primary, 10, 3.0);
    },
  };
}
