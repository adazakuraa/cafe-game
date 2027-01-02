// 立体の部品を作る道具と、共通の材質。
import * as THREE from 'three';
import { wood } from './textures';

export function createKit(scene: THREE.Scene) {
  const mat = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });
  const textured = (map: THREE.Texture, roughness = 0.75) => new THREE.MeshStandardMaterial({ map, roughness });
  function add<T extends THREE.Object3D>(object: T, x: number, y: number, z: number, parent: THREE.Object3D = scene): T {
    object.position.set(x, y, z);
    object.traverse((o) => { if (o instanceof THREE.Mesh && !(o.material as THREE.Material).transparent) { o.castShadow = true; o.receiveShadow = true; } });
    parent.add(object);
    return object;
  }
  return {
    mat, textured, add,
    box: (w: number, h: number, d: number, m: THREE.Material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m),
    cylinder: (rt: number, rb: number, h: number, m: THREE.Material) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 24), m),
    darkWood: textured(wood([104, 60, 38])),
    topWood: textured(wood([160, 102, 62], 2, 4, 1), 0.4),
    brass: mat(0xc9994a, { metalness: 0.6, roughness: 0.35 }),
    porcelain: mat(0xf1e7d0, { roughness: 0.3 }),
    ink: mat(0x2a1a14),
    glass: new THREE.MeshStandardMaterial({ color: 0xdff2ea, transparent: true, opacity: 0.3, roughness: 0.05, depthWrite: false }),
  };
}
export type Kit = ReturnType<typeof createKit>;
