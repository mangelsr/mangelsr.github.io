import * as THREE from 'three';
import { disposeObject3D } from '../../shared/threeTheme';
import { mulberry32 } from '../prng';
import type { DioramaContext, DioramaInstance } from '../types';

export function createVortexDiorama(ctx: DioramaContext): DioramaInstance {
  const { group, colors, seed, spawnBurst } = ctx;

  const shipGroup = new THREE.Group();
  shipGroup.position.set(-1.4, 0.6, 0.6);
  group.add(shipGroup);

  const hullMat = new THREE.MeshStandardMaterial({
    color: colors.surface,
    emissive: colors.primary,
    emissiveIntensity: 0.28,
    metalness: 0.7,
    roughness: 0.25,
  });
  const wingMat = new THREE.MeshStandardMaterial({
    color: colors.secondary,
    emissive: colors.secondary,
    emissiveIntensity: 0.35,
    metalness: 0.6,
    roughness: 0.3,
  });

  const fuselageGeo = new THREE.ConeGeometry(0.42, 2.2, 6);
  fuselageGeo.rotateX(Math.PI / 2);
  shipGroup.add(new THREE.Mesh(fuselageGeo, hullMat));

  const wings = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.72), wingMat);
  wings.position.set(0, -0.05, -0.25);
  shipGroup.add(wings);

  const cockpitGeo = new THREE.SphereGeometry(0.24, 12, 12);
  cockpitGeo.scale(0.8, 0.6, 1.5);
  const cockpit = new THREE.Mesh(
    cockpitGeo,
    new THREE.MeshBasicMaterial({ color: colors.primary })
  );
  cockpit.position.set(0, 0.22, 0.15);
  shipGroup.add(cockpit);

  const thrusterGeo = new THREE.ConeGeometry(0.14, 0.75, 8);
  thrusterGeo.rotateX(-Math.PI / 2);
  const thrusterMat = new THREE.MeshBasicMaterial({
    color: colors.warm,
    transparent: true,
    opacity: 0.85,
  });
  const thrusterL = new THREE.Mesh(thrusterGeo, thrusterMat);
  thrusterL.position.set(-0.48, -0.05, -0.95);
  const thrusterR = new THREE.Mesh(thrusterGeo, thrusterMat);
  thrusterR.position.set(0.48, -0.05, -0.95);
  shipGroup.add(thrusterL, thrusterR);

  const planetUniforms = {
    uTime: { value: 0 },
    uColorA: { value: new THREE.Color(colors.secondary) },
    uColorB: { value: new THREE.Color(colors.primary) },
  };
  const planetMat = new THREE.ShaderMaterial({
    uniforms: planetUniforms,
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vPos;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      varying vec3 vPos;
      uniform float uTime;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      void main() {
        float band = sin(vPos.y * 4.5 + sin(vPos.x * 2.5 + uTime * 0.7) * 1.4) * 0.5 + 0.5;
        vec3 base = mix(uColorA, uColorB, band);
        float fresnel = pow(1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 2.4);
        vec3 col = base * 0.75 + uColorB * fresnel * 0.9;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const planet = new THREE.Mesh(new THREE.SphereGeometry(1.65, 32, 32), planetMat);
  planet.position.set(2.8, 0.9, -2.2);
  planet.userData.allowWireframe = false;
  group.add(planet);

  const planetRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.45, 0.045, 8, 64),
    new THREE.MeshBasicMaterial({ color: colors.primary, transparent: true, opacity: 0.55 })
  );
  planetRing.position.copy(planet.position);
  planetRing.rotation.set(Math.PI * 0.38, 0.25, 0);
  group.add(planetRing);

  const rand = mulberry32(seed);
  const meteors: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.24 + rand() * 0.28, 0),
      new THREE.MeshStandardMaterial({
        color: colors.surface,
        emissive: colors.warm,
        emissiveIntensity: 0.18,
        roughness: 0.8,
      })
    );
    m.position.set((rand() - 0.5) * 9, (rand() - 0.3) * 3.2, (rand() - 0.5) * 7);
    m.userData.spin = new THREE.Vector3(rand() * 1.5, rand() * 1.5, rand() * 1.2);
    group.add(m);
    meteors.push(m);
  }

  const sharedBoltGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.85, 6);
  sharedBoltGeo.rotateX(Math.PI / 2);
  const sharedBoltMat = new THREE.MeshBasicMaterial({ color: colors.emerald });
  const laserOffsets = [new THREE.Vector3(-0.7, -0.05, 0.8), new THREE.Vector3(0.7, -0.05, 0.8)];
  const lasers: { mesh: THREE.Mesh; vel: THREE.Vector3; life: number }[] = [];

  const fireLasers = () => {
    for (const off of laserOffsets) {
      const bolt = new THREE.Mesh(sharedBoltGeo, sharedBoltMat);
      bolt.userData.allowWireframe = false;
      bolt.position.copy(shipGroup.position).add(off);
      bolt.rotation.copy(shipGroup.rotation);
      const dir = new THREE.Vector3(0, 0, 1).applyEuler(shipGroup.rotation).multiplyScalar(14);
      group.add(bolt);
      lasers.push({ mesh: bolt, vel: dir, life: 0 });
    }
  };

  return {
    update: (elapsed, dt) => {
      planetUniforms.uTime.value = elapsed;
      shipGroup.position.y = 0.65 + Math.sin(elapsed * 2.1) * 0.22;
      shipGroup.rotation.z = Math.sin(elapsed * 1.3) * 0.22;
      shipGroup.rotation.y = Math.sin(elapsed * 0.8) * 0.25 + 0.35;

      const thrustScale = 0.85 + Math.sin(elapsed * 26) * 0.25;
      thrusterL.scale.set(1, 1, thrustScale);
      thrusterR.scale.set(1, 1, thrustScale);

      planetRing.rotation.z = elapsed * 0.35;

      for (const m of meteors) {
        const spin = m.userData.spin as THREE.Vector3;
        m.rotation.x += spin.x * dt;
        m.rotation.y += spin.y * dt;
      }

      for (let i = lasers.length - 1; i >= 0; i--) {
        const l = lasers[i];
        l.life += dt;
        l.mesh.position.addScaledVector(l.vel, dt);
        if (l.life > 0.9) {
          group.remove(l.mesh);
          lasers.splice(i, 1);
        }
      }
    },
    triggerAction: () => {
      fireLasers();
      spawnBurst(shipGroup.position.clone().add(new THREE.Vector3(0, 0, 1)), colors.primary, 10, 3.2);
    },
    dispose: () => {
      for (const l of lasers) {
        group.remove(l.mesh);
      }
      lasers.length = 0;
      sharedBoltGeo.dispose();
      sharedBoltMat.dispose();
      disposeObject3D(group);
    },
  };
}
