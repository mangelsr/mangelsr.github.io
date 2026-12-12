import * as THREE from 'three';
import type { DioramaContext, DioramaInstance } from '../types';

export function createCombatDiorama(ctx: DioramaContext): DioramaInstance {
  const { group, colors, spawnBurst } = ctx;

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.15, 0),
    new THREE.MeshStandardMaterial({
      color: colors.surface,
      emissive: colors.primary,
      emissiveIntensity: 0.4,
      metalness: 0.7,
      roughness: 0.2,
    })
  );
  core.position.y = 0.5;
  group.add(core);

  const coreWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.38, 0)),
    new THREE.LineBasicMaterial({ color: colors.primary, transparent: true, opacity: 0.85 })
  );
  core.add(coreWire);

  const ringConfigs = [
    { radius: 2.3, color: colors.primary, tiltX: 0.55, tiltZ: 0.2, speed: 0.9 },
    { radius: 2.95, color: colors.secondary, tiltX: -0.65, tiltZ: 0.5, speed: -0.7 },
    { radius: 3.6, color: colors.emerald, tiltX: 0.25, tiltZ: -0.75, speed: 0.55 },
  ];

  const nodeGeo = new THREE.BoxGeometry(0.28, 0.28, 0.28);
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
    });
    for (let n = 0; n < 3; n++) {
      const angle = (n / 3) * Math.PI * 2;
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.set(Math.cos(angle) * cfg.radius, 0, Math.sin(angle) * cfg.radius);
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
      core.rotation.y = elapsed * 0.7;
      core.rotation.x = Math.sin(elapsed * 0.5) * 0.25;
      core.scale.setScalar(burstScale);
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
