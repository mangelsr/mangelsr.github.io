import * as THREE from 'three';
import {
  applyPaletteToObject,
  extractInstancedPart,
  loadDioramaModel,
} from '../assetLoader';
import type { DioramaContext, DioramaInstance } from '../types';

export async function createCombatDiorama(ctx: DioramaContext): Promise<DioramaInstance> {
  const { group, colors, spawnBurst } = ctx;
  const gltf = await loadDioramaModel('/models/dioramas/combat.glb');

  const coreContainer = new THREE.Group();
  coreContainer.position.y = 0.5;
  group.add(coreContainer);

  const coreTemplate = gltf.scene.getObjectByName('Combat_Core');
  if (coreTemplate) {
    const coreModel = coreTemplate.clone(true);
    applyPaletteToObject(coreModel, colors);
    coreContainer.add(coreModel);
  }

  const coreWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.42, 0)),
    new THREE.LineBasicMaterial({ color: colors.primary, transparent: true, opacity: 0.65 })
  );
  coreContainer.add(coreWire);

  const ringConfigs = [
    { radius: 2.3, color: colors.primary, tiltX: 0.55, tiltZ: 0.2, speed: 0.9 },
    { radius: 2.95, color: colors.secondary, tiltX: -0.65, tiltZ: 0.5, speed: -0.7 },
    { radius: 3.6, color: colors.emerald, tiltX: 0.25, tiltZ: -0.75, speed: 0.55 },
  ];

  const nodePart = extractInstancedPart(gltf, 'ECS_Node', colors, 'Mat_Primary');
  nodePart.material.dispose();
  const pivots: { group: THREE.Group; speed: number }[] = [];

  ringConfigs.forEach((cfg, idx) => {
    const pivot = new THREE.Group();
    pivot.position.y = 0.5;
    pivot.rotation.set(cfg.tiltX, idx * 0.8, cfg.tiltZ);
    group.add(pivot);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(cfg.radius, 0.028, 8, 72),
      new THREE.MeshBasicMaterial({ color: cfg.color, transparent: true, opacity: 0.6 })
    );
    ring.rotation.x = Math.PI / 2;
    pivot.add(ring);

    const nodeMat = new THREE.MeshStandardMaterial({
      color: cfg.color,
      emissive: cfg.color,
      emissiveIntensity: 0.65,
      metalness: 0.5,
      roughness: 0.28,
    });
    for (let n = 0; n < 3; n++) {
      const angle = (n / 3) * Math.PI * 2;
      const node = new THREE.Mesh(nodePart.geometry, nodeMat);
      node.userData.sharedGeometry = true;
      node.userData.sharedMaterial = n > 0;
      node.position.set(Math.cos(angle) * cfg.radius, 0, Math.sin(angle) * cfg.radius);
      node.lookAt(0, 0, 0);
      pivot.add(node);
    }

    pivots.push({ group: pivot, speed: cfg.speed });
  });

  const slashArc = new THREE.Mesh(
    new THREE.TorusGeometry(2.2, 0.06, 6, 32, Math.PI * 0.7),
    new THREE.MeshBasicMaterial({ color: colors.warm, transparent: true, opacity: 0.85 })
  );
  slashArc.position.y = 0.5;
  slashArc.rotation.x = Math.PI / 2;
  group.add(slashArc);

  let burstScale = 1;

  return {
    update: (elapsed, dt) => {
      burstScale += (1 - burstScale) * Math.min(dt * 6, 1);
      coreContainer.rotation.y = elapsed * 0.7;
      coreContainer.rotation.x = Math.sin(elapsed * 0.5) * 0.25;
      coreContainer.scale.setScalar(burstScale);
      slashArc.rotation.z = elapsed * 2.8;

      for (const p of pivots) {
        p.group.rotation.y += p.speed * dt;
      }
    },
    triggerAction: () => {
      burstScale = 1.35;
      spawnBurst(new THREE.Vector3(0, 0.5, 0), colors.warm, 22, 5.5);
    },
  };
}
