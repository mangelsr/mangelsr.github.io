import * as THREE from 'three';
import {
  createPaletteMaterial,
  extractInstancedPart,
  loadDioramaModel,
} from '../assetLoader';
import { mulberry32 } from '../prng';
import type { DioramaContext, DioramaInstance } from '../types';

export async function createDungeonDiorama(ctx: DioramaContext): Promise<DioramaInstance> {
  const { group, colors, seed, spawnBurst, rerollDungeonSeed } = ctx;
  const rand = mulberry32(seed);
  const gltf = await loadDioramaModel('/models/dioramas/dungeon-kit.glb');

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

  const slabPart = extractInstancedPart(gltf, 'Module_RoomSlab', colors, 'Mat_Surface');
  slabPart.material.dispose();
  const pillarPart = extractInstancedPart(gltf, 'Module_Pillar', colors, 'Mat_Primary');
  const bridgePart = extractInstancedPart(gltf, 'Module_Bridge', colors, 'Mat_Secondary');
  const crystalPart = extractInstancedPart(gltf, 'Node_Crystal', colors, 'Mat_Emerald');
  crystalPart.material.dispose();

  const floatingNodes: THREE.Mesh[] = [];
  const pathPoints: THREE.Vector3[] = [];
  const pillarMatrices: THREE.Matrix4[] = [];
  const dummy = new THREE.Object3D();

  rooms.forEach((r, idx) => {
    const isSeedRoom = idx === 0;
    const color = isSeedRoom
      ? colors.emerald
      : idx === rooms.length - 1
        ? colors.warm
        : colors.primary;

    const slabMat = new THREE.MeshStandardMaterial({
      color: colors.surface,
      emissive: color,
      emissiveIntensity: 0.2,
      roughness: 0.36,
      metalness: 0.52,
    });
    const mesh = new THREE.Mesh(slabPart.geometry, slabMat);
    mesh.userData.sharedGeometry = true;
    mesh.scale.set(r.w, r.h, r.d);
    mesh.position.set(r.x, -1.2, r.z);
    group.add(mesh);

    const tempBox = new THREE.BoxGeometry(r.w, r.h, r.d);
    const edges = new THREE.EdgesGeometry(tempBox);
    tempBox.dispose();
    const edgeMat = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: 0.55,
    });
    const wire = new THREE.LineSegments(edges, edgeMat);
    wire.position.set(r.x, -1.2 + r.h / 2, r.z);
    group.add(wire);

    // 4 corner pillars per room via InstancedMesh
    const ox = r.w * 0.5 - 0.14;
    const oz = r.d * 0.5 - 0.14;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        dummy.position.set(r.x + sx * ox, -1.2, r.z + sz * oz);
        dummy.scale.set(1, r.h + 0.18, 1);
        dummy.updateMatrix();
        pillarMatrices.push(dummy.matrix.clone());
      }
    }

    const nodeMat = createPaletteMaterial('Mat_Emerald', colors);
    if (nodeMat instanceof THREE.MeshStandardMaterial) {
      nodeMat.color.setHex(color);
      nodeMat.emissive.setHex(color);
      nodeMat.emissiveIntensity = 0.85;
    }
    const node = new THREE.Mesh(crystalPart.geometry, nodeMat);
    node.userData.sharedGeometry = true;
    node.position.set(r.x, -1.2 + r.h + 0.44, r.z);
    node.userData.floatBase = node.position.y;
    node.userData.phase = idx * 0.8;
    group.add(node);
    floatingNodes.push(node);

    pathPoints.push(new THREE.Vector3(r.x, -1.2 + r.h + 0.2, r.z));
  });

  if (pillarMatrices.length > 0) {
    const pillars = new THREE.InstancedMesh(
      pillarPart.geometry,
      pillarPart.material,
      pillarMatrices.length
    );
    pillars.userData.sharedGeometry = true;
    pillarMatrices.forEach((m, idx) => pillars.setMatrixAt(idx, m));
    pillars.instanceMatrix.needsUpdate = true;
    group.add(pillars);
  } else {
    pillarPart.material.dispose();
  }

  // Corridor bridges via InstancedMesh
  const bridgeMatrices: THREE.Matrix4[] = [];
  for (let i = 0; i < rooms.length - 1; i++) {
    const a = rooms[i];
    const b = rooms[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;

    dummy.rotation.set(0, 0, 0);
    dummy.position.set(a.x + dx / 2, -1.2, a.z);
    dummy.scale.set(Math.max(Math.abs(dx), 0.38), 0.16, 0.4);
    dummy.updateMatrix();
    bridgeMatrices.push(dummy.matrix.clone());

    dummy.rotation.set(0, Math.PI / 2, 0);
    dummy.position.set(b.x, -1.2, a.z + dz / 2);
    dummy.scale.set(Math.max(Math.abs(dz), 0.38), 0.16, 0.4);
    dummy.updateMatrix();
    bridgeMatrices.push(dummy.matrix.clone());
  }

  if (bridgeMatrices.length > 0) {
    const bridges = new THREE.InstancedMesh(
      bridgePart.geometry,
      bridgePart.material,
      bridgeMatrices.length
    );
    bridges.userData.sharedGeometry = true;
    bridgeMatrices.forEach((m, idx) => bridges.setMatrixAt(idx, m));
    bridges.instanceMatrix.needsUpdate = true;
    group.add(bridges);
  } else {
    bridgePart.material.dispose();
  }

  let navCurve: THREE.CatmullRomCurve3 | null = null;
  let navOrb: THREE.Mesh | null = null;
  if (pathPoints.length >= 2) {
    navCurve = new THREE.CatmullRomCurve3(pathPoints, true);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(navCurve, 72, 0.035, 6, true),
      new THREE.MeshBasicMaterial({
        color: colors.emerald,
        transparent: true,
        opacity: 0.65,
      })
    );
    tube.userData.allowWireframe = false;
    group.add(tube);

    navOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 16, 16),
      new THREE.MeshBasicMaterial({ color: colors.emerald })
    );
    navOrb.userData.allowWireframe = false;
    group.add(navOrb);
  }

  let spawnTimer = 0;

  return {
    update: (elapsed, dt) => {
      spawnTimer = Math.min(spawnTimer + dt * 3.2, 1);
      const ease = 1 - Math.pow(1 - spawnTimer, 3);
      group.scale.y = Math.max(0.05, ease);

      for (const node of floatingNodes) {
        node.position.y =
          (node.userData.floatBase as number) +
          Math.sin(elapsed * 2.4 + (node.userData.phase as number)) * 0.12;
        node.rotation.y = elapsed * 1.4;
      }

      if (navCurve && navOrb) {
        navOrb.position.copy(navCurve.getPointAt((elapsed * 0.14) % 1));
      }
    },
    triggerAction: () => {
      rerollDungeonSeed();
      spawnBurst(new THREE.Vector3(0, 0.2, 0), colors.emerald, 20, 5.2);
    },
  };
}
