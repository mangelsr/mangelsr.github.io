import * as THREE from 'three';
import { mulberry32 } from '../prng';
import type { DioramaContext, DioramaInstance } from '../types';

export function createDungeonDiorama(ctx: DioramaContext): DioramaInstance {
  const { group, colors, seed, spawnBurst, rerollDungeonSeed } = ctx;
  const rand = mulberry32(seed);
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

  const floatingNodes: THREE.Mesh[] = [];
  const pathPoints: THREE.Vector3[] = [];
  const nodeGeo = new THREE.OctahedronGeometry(0.16, 0);

  rooms.forEach((r, idx) => {
    const isSeedRoom = idx === 0;
    const color = isSeedRoom
      ? colors.emerald
      : idx === rooms.length - 1
        ? colors.warm
        : colors.primary;

    const boxGeo = new THREE.BoxGeometry(r.w, r.h, r.d);
    const boxMat = new THREE.MeshStandardMaterial({
      color: colors.surface,
      emissive: color,
      emissiveIntensity: 0.22,
      roughness: 0.35,
      metalness: 0.55,
    });
    const mesh = new THREE.Mesh(boxGeo, boxMat);
    mesh.position.set(r.x, -1.2 + r.h / 2, r.z);
    group.add(mesh);

    const edges = new THREE.EdgesGeometry(boxGeo);
    const edgeMat = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: 0.88,
    });
    mesh.add(new THREE.LineSegments(edges, edgeMat));

    const nodeMat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.9,
    });
    const node = new THREE.Mesh(nodeGeo, nodeMat);
    node.position.set(r.x, -1.2 + r.h + 0.36, r.z);
    node.userData.floatBase = node.position.y;
    node.userData.phase = idx * 0.8;
    group.add(node);
    floatingNodes.push(node);

    pathPoints.push(new THREE.Vector3(r.x, -1.2 + r.h + 0.18, r.z));
  });

  for (let i = 0; i < rooms.length - 1; i++) {
    const a = rooms[i];
    const b = rooms[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;

    const segMat = new THREE.MeshStandardMaterial({
      color: colors.secondary,
      emissive: colors.secondary,
      emissiveIntensity: 0.35,
      roughness: 0.4,
      metalness: 0.4,
    });

    const seg1 = new THREE.Mesh(
      new THREE.BoxGeometry(Math.max(Math.abs(dx), 0.35), 0.14, 0.36),
      segMat
    );
    seg1.position.set(a.x + dx / 2, -1.12, a.z);
    group.add(seg1);

    const seg2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.14, Math.max(Math.abs(dz), 0.35)),
      segMat.clone()
    );
    seg2.position.set(b.x, -1.12, a.z + dz / 2);
    group.add(seg2);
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
