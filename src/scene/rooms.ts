// 店の奥の壁。単位はおよそメートル。建具は実際にありうる寸法と作りにする。
// 窓=時刻と天気 / 時計=時刻 / 本と天球儀・星図=話の糸口 
import * as THREE from 'three';
import { clockFace, fanlight, globeMap, wallpaper } from './textures';
import type { Kit } from './kit';

export type Room = { group: THREE.Group; hour: THREE.Object3D; minute: THREE.Object3D };

const WALL = -2.4;
/** arch は top より上に足す半円(楕円)の高さ */
type Opening = { x: number; width: number; bottom: number; top: number; arch?: number };

/** 壁と腰板と天井の梁。openings は窓や扉の穴。 */
function wall(kit: Kit, group: THREE.Group, openings: Opening[]): void {
  const shape = new THREE.Shape([new THREE.Vector2(-5, 0), new THREE.Vector2(5, 0), new THREE.Vector2(5, 5), new THREE.Vector2(-5, 5)]);
  for (const { x, width, bottom, top, arch } of openings) {
    const [l, r] = [x - width / 2, x + width / 2];
    const hole = new THREE.Path();
    hole.moveTo(l, bottom);
    hole.lineTo(r, bottom);
    hole.lineTo(r, top);
    if (arch) hole.absellipse(x, top, width / 2, arch, 0, Math.PI, false, 0);
    else hole.lineTo(l, top);
    hole.lineTo(l, bottom);
    shape.holes.push(hole);
  }
  const paper = wallpaper();
  paper.repeat.set(2.2, 2.2);
  kit.add(new THREE.Mesh(new THREE.ShapeGeometry(shape), kit.textured(paper, 0.95)), 0, 0, WALL, group);
  // 腰板(扉の前は切る)
  let from = -5;
  const doors = openings.filter((o) => o.bottom < 0.5).sort((a, b) => a.x - b.x);
  for (const to of [...doors.map((d) => d.x - d.width / 2 - 0.08), 5]) {
    const door = doors.find((d) => Math.abs(d.x - d.width / 2 - 0.08 - to) < 0.001);
    kit.add(kit.box(to - from, 0.92, 0.03, kit.darkWood), (from + to) / 2, 0.46, WALL + 0.015, group);
    kit.add(kit.box(to - from, 0.05, 0.06, kit.topWood), (from + to) / 2, 0.93, WALL + 0.03, group);
    if (door) from = door.x + door.width / 2 + 0.08;
  }
  kit.add(kit.box(10, 0.16, 0.22, kit.darkWood), 0, 3.46, WALL + 0.11, group);
}

/** 窓枠と桟。上のアーチは色ガラス。 */
function frame(kit: Kit, group: THREE.Group, o: Opening, panes: number): void {
  const { x, width, bottom, top, arch = 0.3 } = o;
  const middle = (bottom + top) / 2;
  for (const side of [-1, 1]) kit.add(kit.box(0.08, top - bottom + 0.08, 0.12, kit.darkWood), x + side * (width / 2 + 0.02), middle, WALL + 0.02, group);
  for (const y of [bottom, top]) kit.add(kit.box(width + 0.12, 0.08, 0.12, kit.darkWood), x, y, WALL + 0.02, group);
  for (let i = 1; i < panes; i++) kit.add(kit.box(0.04, top - bottom, 0.06, kit.darkWood), x - width / 2 + (width * i) / panes, middle, WALL, group);
  const curve = new THREE.CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => {
    const a = (i / 24) * Math.PI;
    return new THREE.Vector3(x + Math.cos(a) * (width / 2 + 0.02), top + Math.sin(a) * (arch + 0.02), WALL + 0.04);
  }));
  kit.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.045, 8), kit.darkWood), 0, 0, 0, group);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(1, 48, 0, Math.PI), new THREE.MeshBasicMaterial({ map: fanlight(), transparent: true, opacity: 0.88 }));
  glass.scale.set(width / 2, arch, 1);
  kit.add(glass, x, top, WALL - 0.01, group);
}

function window_(kit: Kit, group: THREE.Group, o: Opening, panes: number): void {
  frame(kit, group, o, panes);
  kit.add(kit.box(o.width + 0.22, 0.06, 0.2, kit.topWood), o.x, o.bottom - 0.05, WALL + 0.09, group);
  const cloth = kit.mat(0x8c3a30, { roughness: 1, side: THREE.DoubleSide });
  const height = o.top - o.bottom;
  kit.add(kit.cylinder(0.014, 0.014, o.width + 0.4, kit.brass), o.x, o.top - 0.07, WALL + 0.13, group).rotation.z = Math.PI / 2;
  for (const side of [-1, 1]) {
    // 途中を紐で束ねたカーテン
    const s = new THREE.Shape([
      new THREE.Vector2(0, 0), new THREE.Vector2(0.26, 0), new THREE.Vector2(0.1, -height * 0.62),
      new THREE.Vector2(0.19, -height), new THREE.Vector2(0, -height),
    ]);
    const curtain = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }), cloth);
    curtain.scale.x = -side;
    kit.add(curtain, o.x + side * (o.width / 2 + 0.19), o.top - 0.08, WALL + 0.1, group);
    kit.add(kit.box(0.14, 0.045, 0.07, kit.brass), o.x + side * (o.width / 2 + 0.13), o.top - height * 0.62, WALL + 0.13, group);
  }
}

/** 掛け時計。針は時間帯に合わせて回す。 */
function clock(kit: Kit, group: THREE.Group, x: number, y: number) {
  kit.add(new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 8, 32), kit.darkWood), x, y, WALL + 0.07, group);
  kit.add(new THREE.Mesh(new THREE.CircleGeometry(0.18, 32), new THREE.MeshStandardMaterial({ map: clockFace() })), x, y, WALL + 0.06, group);
  const hand = (length: number, width: number) => {
    const pivot = kit.add(new THREE.Group(), x, y, WALL + 0.085, group);
    kit.add(kit.box(width, length, 0.008, kit.ink), 0, length / 2 - 0.012, 0, pivot);
    return pivot;
  };
  return { hour: hand(0.09, 0.023), minute: hand(0.145, 0.014) };
}

/** 本を立てて並べる。同じ色の続き物をまとめ、高さと奥行きをそろえる。 */
function books(kit: Kit, group: THREE.Group, x0: number, x1: number, y: number, seed: number): void {
  const colors = [0x8c3a30, 0x2f4f60, 0xa9823d, 0x4f6336, 0x5a3550, 0xbda77c];
  let x = x0;
  for (let set = Math.abs(seed); x < x1 - 0.06; set++) {
    const color = kit.mat(colors[(set * 5) % colors.length]);
    const height = 0.25 + ((set * 7) % 4) * 0.025;
    const count = 2 + ((set * 3) % 3);
    for (let i = 0; i < count && x < x1 - 0.05; i++, x += 0.052) {
      kit.add(kit.box(0.046, height, 0.17, color), x + 0.026, y + height / 2, WALL + 0.15, group);
      kit.add(kit.box(0.048, 0.012, 0.172, kit.brass), x + 0.026, y + height * 0.78, WALL + 0.15, group);
    }
    x += 0.01;
  }
}

/** 本棚。床から top まで、44cm おきに棚板。 */
function bookcase(kit: Kit, group: THREE.Group, x0: number, x1: number, top: number, seed: number): void {
  const [x, width] = [(x0 + x1) / 2, x1 - x0];
  const bays = Math.max(1, Math.round(width / 0.8));
  for (let i = 0; i <= bays; i++) kit.add(kit.box(0.05, top, 0.28, kit.darkWood), x0 + (width * i) / bays, top / 2, WALL + 0.14, group);
  kit.add(kit.box(width + 0.09, 0.06, 0.31, kit.topWood), x, top, WALL + 0.155, group);
  for (let y = top - 0.44, row = 0; y > 0.4; y -= 0.44, row++) {
    kit.add(kit.box(width, 0.035, 0.27, kit.topWood), x, y, WALL + 0.14, group);
    for (let i = 0; i < bays; i++) books(kit, group, x0 + (width * i) / bays + 0.03, x0 + (width * (i + 1)) / bays - 0.03, y + 0.018, seed + row * 2 + i * 3);
  }
}

/** 天球儀 */
function globe(kit: Kit, group: THREE.Group, x: number, y: number): void {
  const z = WALL + 0.17;
  kit.add(kit.cylinder(0.09, 0.11, 0.03, kit.darkWood), x, y + 0.015, z, group);
  kit.add(kit.cylinder(0.014, 0.02, 0.08, kit.brass), x, y + 0.07, z, group);
  kit.add(new THREE.Mesh(new THREE.SphereGeometry(0.14, 32, 20), new THREE.MeshStandardMaterial({ map: globeMap(), roughness: 0.5 })), x, y + 0.25, z, group);
  kit.add(new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.009, 8, 40), kit.brass), x, y + 0.25, z, group).rotation.z = 0.4;
  kit.add(new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.012, 8, 40), kit.brass), x, y + 0.25, z, group).rotation.x = Math.PI / 2;
}

// 中央の大窓を、腰より高い本棚ではさむ。横は中央から ±1.4 が、どの端末でも必ず見える。
export function buildRoom(kit: Kit): Room {
  const group = new THREE.Group();
  const main: Opening = { x: 0, width: 1.5, bottom: 1.12, top: 2.5, arch: 0.38 };
  wall(kit, group, [main]);
  window_(kit, group, main, 3);
  bookcase(kit, group, -2.4, -0.98, 1.92, 1);
  bookcase(kit, group, 0.98, 2.4, 1.92, 4);
  globe(kit, group, -1.14, 1.95);
  return { group, ...clock(kit, group, 1.19, 2.5) };
}
