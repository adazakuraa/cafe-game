// 吊り灯り: 外が濃い緑、内が白の琺瑯の笠(昭和の型)
import * as THREE from 'three';
import type { Kit } from './kit';
import { radialGlow } from './textures';

const Z = -0.7;

/** 返り値は明るさを変える関数。0 で消灯、1 でいつもの明るさ */
export function buildLamp(kit: Kit): (level: number) => void {
  const { add, mat, cylinder, brass } = kit;
  const profile = [[0.29, 0], [0.285, 0.018], [0.2, 0.05], [0.085, 0.1], [0.06, 0.17]].map(([r, y]) => new THREE.Vector2(r, y));
  const shade = (material: THREE.Material, y: number) => add(new THREE.Mesh(new THREE.LatheGeometry(profile, 48), material), 0, y, Z);
  shade(mat(0x1f4a3c, { roughness: 0.22, metalness: 0.35, side: THREE.FrontSide }), 2.94);
  const inner = mat(0xfff4dc, { emissive: 0xffd9a0, emissiveIntensity: 0.5, side: THREE.BackSide });
  shade(inner, 2.938);
  add(new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.008, 8, 40), brass), 0, 2.94, Z).rotation.x = Math.PI / 2;
  add(cylinder(0.045, 0.06, 0.08, mat(0x1f4a3c, { roughness: 0.25, metalness: 0.35 })), 0, 3.14, Z);
  add(cylinder(0.007, 0.007, 1.3, mat(0x2a1a12)), 0, 3.81, Z);
  const bulb = new THREE.MeshBasicMaterial({ color: 0xffe2a0 });
  add(new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), bulb), 0, 2.94, Z);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialGlow('rgba(255,196,120,0.4)'), blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.scale.set(0.8, 0.5, 1);
  add(halo, 0, 2.92, Z + 0.05);
  const [off, on] = [new THREE.Color(0x3a3430), new THREE.Color(0xffe2a0)];
  return (level) => {
    inner.emissiveIntensity = 0.5 * level;
    bulb.color.lerpColors(off, on, level);
    halo.material.opacity = level;
  };
}
