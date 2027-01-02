// 「光と影」の追加分: 灯りの下の光だまり、光の筋と埃、器の接地の影。
// 元の見た目に戻せるよう、ここで足すものは set(false) ですべて消える。
import * as THREE from 'three';
import type { Kit } from './kit';
import { radialGlow } from './textures';

/** 上が濃く、下と左右に向かって消える光の筋 */
function beam(): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  for (let y = 0; y < 128; y++) {
    const half = 16 + (y / 128) * 48;
    const across = g.createLinearGradient(64 - half, 0, 64 + half, 0);
    const alpha = (1 - y / 128) ** 1.3 * Math.min(1, y / 10);
    across.addColorStop(0, 'rgba(255,210,150,0)');
    across.addColorStop(0.5, `rgba(255,210,150,${alpha})`);
    across.addColorStop(1, 'rgba(255,210,150,0)');
    g.fillStyle = across;
    g.fillRect(0, y, 128, 1);
  }
  return new THREE.CanvasTexture(c);
}

export function createMood(kit: Kit, scene: THREE.Scene) {
  const { add } = kit;
  const extras = new THREE.Group();
  scene.add(extras);

  // 灯りから落ちる光。影はこの光で作る。
  const spot = new THREE.SpotLight(0xffbe74, 0, 5, 0.62, 0.85, 1.2);
  spot.position.set(0, 2.9, -0.25);
  spot.target.position.set(0, 1.0, -0.75);
  spot.castShadow = true;
  spot.shadow.mapSize.set(1024, 1024);
  spot.shadow.bias = -0.002;
  scene.add(spot, spot.target);

  const shaft = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.86),
    new THREE.MeshBasicMaterial({ map: beam(), transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false }));
  add(shaft, 0, 1.98, -0.9, extras);
  shaft.castShadow = shaft.receiveShadow = false;

  // 光の中を漂う埃
  const count = 70;
  const seeds = Array.from({ length: count }, (_, i) => [((i * 61) % 97) / 97, ((i * 37) % 89) / 89, ((i * 23) % 53) / 53]);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3));
  const dust = new THREE.Points(geometry, new THREE.PointsMaterial({ color: 0xffdca0, size: 0.012, map: radialGlow('rgba(255,255,255,1)'), transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }));
  extras.add(dust);

  // 器の下の影
  const shade = radialGlow('rgba(20,8,4,.7)');
  for (const [x, z, size] of [[0, -0.44, 0.34], [-0.43, -0.09, 0.42]]) {
    const blot = new THREE.Mesh(new THREE.PlaneGeometry(size, size * 0.8), new THREE.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false }));
    add(blot, x + 0.02, 1.032, z + 0.015, extras);
    blot.rotation.x = -Math.PI / 2;
    blot.castShadow = blot.receiveShadow = false;
  }

  return {
    /** level は灯りの明るさ(0 で消灯) */
    set(on: boolean, lampPower: number, level: number) {
      extras.visible = on;
      spot.intensity = on ? (5 + lampPower * 0.8) * level : 0;
      shaft.material.opacity = 0.1 * level;
      dust.material.opacity = 0.7 * level;
    },
    update(time: number) {
      const position = geometry.getAttribute('position');
      seeds.forEach(([a, b, c], i) => {
        const y = (b + time * (0.006 + c * 0.006)) % 1;
        const half = 0.22 + (1 - y) * 0.5;
        position.setXYZ(i, (a - 0.5) * 2 * half + Math.sin(time * 0.3 + i) * 0.03, 1.15 + y * 1.65, -0.9 + c * 0.5);
      });
      position.needsUpdate = true;
    },
  };
}
