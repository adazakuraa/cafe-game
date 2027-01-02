// 吊り灯りの候補。日本のレトロと西欧の型から。
import * as THREE from 'three';
import type { Kit } from './kit';
import { radialGlow } from './textures';

export const lamps = {
  milk: '乳白ガラス', enamel: '琺瑯の笠', globe: '丸いガラス球', chandelier: '真鍮の三灯', fringe: '房飾りの布笠',
} as const;
export type LampId = keyof typeof lamps;

const Z = -0.7;

export function buildLamp(kit: Kit, id: LampId): THREE.Group {
  const { add, mat, cylinder, brass } = kit;
  const group = new THREE.Group();
  const cord = (from: number) => add(cylinder(0.007, 0.007, 1.3, mat(0x2a1a12)), 0, from + 0.65, Z, group);
  const bulb = (x: number, y: number, r = 0.046) => add(new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe2a0 })), x, y, Z, group);
  const halo = (x: number, y: number, w: number, h: number) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialGlow('rgba(255,196,120,0.4)'), blending: THREE.AdditiveBlending, depthWrite: false }));
    s.scale.set(w, h, 1);
    add(s, x, y, Z + 0.05, group);
  };
  const lathe = (points: number[][], material: THREE.Material, x: number, y: number, segments = 48) =>
    add(new THREE.Mesh(new THREE.LatheGeometry(points.map(([r, h]) => new THREE.Vector2(r, h)), segments), material), x, y, Z, group);
  const ring = (r: number, tube: number, x: number, y: number) => {
    const m = add(new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 40), brass), x, y, Z, group);
    m.rotation.x = Math.PI / 2;
    return m;
  };
  const opal = mat(0xf2ead8, { emissive: 0xffdca8, emissiveIntensity: 0.34, roughness: 0.18, side: THREE.DoubleSide });

  if (id === 'milk') {
    // 縁が波打つ乳白ガラス
    const shade = lathe([[0.27, 0], [0.235, 0.028], [0.17, 0.07], [0.105, 0.125], [0.06, 0.17], [0.04, 0.19]], opal, 0, 2.92, 72);
    const vertex = shade.geometry.attributes.position;
    for (let i = 0; i < vertex.count; i++) {
      const [x, y, z] = [vertex.getX(i), vertex.getY(i), vertex.getZ(i)];
      const wave = Math.cos(Math.atan2(x, z) * 12) * Math.max(0, 1 - y / 0.09);
      vertex.setXYZ(i, x * (1 + wave * 0.05), y - wave * 0.016, z * (1 + wave * 0.05));
    }
    shade.geometry.computeVertexNormals();
    add(cylinder(0.04, 0.048, 0.07, brass), 0, 3.14, Z, group);
    cord(3.14); bulb(0, 2.915); halo(0, 2.9, 0.75, 0.55);
  } else if (id === 'enamel') {
    // 外が濃い緑、内が白の琺瑯
    const profile = [[0.29, 0], [0.285, 0.018], [0.2, 0.05], [0.085, 0.1], [0.06, 0.17]];
    lathe(profile, mat(0x1f4a3c, { roughness: 0.22, metalness: 0.35, side: THREE.FrontSide }), 0, 2.94);
    lathe(profile, mat(0xfff4dc, { emissive: 0xffd9a0, emissiveIntensity: 0.5, side: THREE.BackSide }), 0, 2.938);
    ring(0.29, 0.008, 0, 2.94);
    add(cylinder(0.045, 0.06, 0.08, mat(0x1f4a3c, { roughness: 0.25, metalness: 0.35 })), 0, 3.14, Z, group);
    cord(3.16); bulb(0, 2.94, 0.055); halo(0, 2.92, 0.8, 0.5);
  } else if (id === 'globe') {
    // 学校や駅舎にあった丸い乳白の球
    add(new THREE.Mesh(new THREE.SphereGeometry(0.155, 40, 28), mat(0xf6eedc, { emissive: 0xffdca4, emissiveIntensity: 0.52, roughness: 0.15 })), 0, 3.01, Z, group);
    lathe([[0.1, 0], [0.085, 0.03], [0.04, 0.055], [0.02, 0.09]], brass, 0, 3.13);
    ring(0.097, 0.012, 0, 3.135);
    add(cylinder(0.011, 0.011, 1.2, brass), 0, 3.8, Z, group);
    halo(0, 3.01, 0.78, 0.78);
  } else if (id === 'chandelier') {
    // 真鍮の腕に小さなガラスの笠を三つ。横に広いので、背の低い画面でも切れないよう少し下げる
    group.position.y = -0.13;
    add(cylinder(0.011, 0.011, 1.1, brass), 0, 3.75, Z, group);
    add(new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 14), brass), 0, 3.17, Z, group);
    add(cylinder(0.02, 0.006, 0.09, brass), 0, 3.09, Z, group);
    for (const x of [-0.3, 0, 0.3]) {
      if (x) {
        const arm = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 3.17, Z), new THREE.Vector3(x * 0.5, 2.96, Z), new THREE.Vector3(x, 3.12, Z));
        add(new THREE.Mesh(new THREE.TubeGeometry(arm, 24, 0.012, 8), brass), 0, 0, 0, group);
      }
      const y = x ? 3.12 : 3.21;
      add(cylinder(0.022, 0.03, 0.03, brass), x, y + 0.015, Z, group);
      lathe([[0.024, 0], [0.07, 0.025], [0.075, 0.08], [0.095, 0.115]], opal, x, y + 0.03, 32);
      bulb(x, y + 0.085, 0.03); halo(x, y + 0.09, 0.34, 0.34);
    }
  } else {
    // 房飾りのついた布の笠
    const cloth = mat(0xb5703c, { emissive: 0xd8742c, emissiveIntensity: 0.34, roughness: 1, side: THREE.DoubleSide });
    lathe([[0.25, 0], [0.225, 0.05], [0.17, 0.12], [0.11, 0.17], [0.08, 0.2]], cloth, 0, 2.95, 16);
    ring(0.25, 0.009, 0, 2.95); ring(0.08, 0.008, 0, 3.15);
    const thread = mat(0xd9ac62, { roughness: 0.9 });
    for (let i = 0; i < 56; i++) {
      const a = (i / 56) * Math.PI * 2;
      add(cylinder(0.006, 0.008, 0.075 + (i % 2) * 0.012, thread), Math.sin(a) * 0.25, 2.908, Z + Math.cos(a) * 0.25, group);
    }
    cord(3.15); bulb(0, 2.93); halo(0, 2.9, 0.75, 0.55);
  }
  return group;
}
