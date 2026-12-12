import * as THREE from 'three';

interface BurstParticle {
  mesh: THREE.Mesh;
  material: THREE.MeshBasicMaterial;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

/**
 * Manages transient impact/action particle bursts using a shared geometry.
 */
export class BurstSystem {
  readonly group = new THREE.Group();
  private readonly sharedGeo = new THREE.OctahedronGeometry(0.11, 0);
  private readonly particles: BurstParticle[] = [];

  spawn(origin: THREE.Vector3, colorHex: number, count = 18, speed = 4.5): void {
    for (let i = 0; i < count; i++) {
      const material = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 1,
      });
      const mesh = new THREE.Mesh(this.sharedGeo, material);
      mesh.position.copy(origin);
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        Math.random() * 1.4 + 0.2,
        (Math.random() - 0.5) * 2
      )
        .normalize()
        .multiplyScalar(speed * (0.45 + Math.random() * 0.8));

      this.group.add(mesh);
      this.particles.push({
        mesh,
        material,
        vel,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.45,
      });
    }
  }

  update(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.vel.y -= 6.5 * dt;
      const ratio = 1 - p.life / p.maxLife;
      p.mesh.scale.setScalar(Math.max(ratio, 0.01));
      p.material.opacity = Math.max(ratio, 0);

      if (p.life >= p.maxLife) {
        this.group.remove(p.mesh);
        p.material.dispose();
        this.particles.splice(i, 1);
      }
    }
  }

  dispose(): void {
    for (const p of this.particles) {
      this.group.remove(p.mesh);
      p.material.dispose();
    }
    this.particles.length = 0;
    this.sharedGeo.dispose();
  }
}
