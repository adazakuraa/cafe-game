// 店の奥の壁の候補。置く物には必ず役割を持たせる。
// 窓=時刻と天気を知らせる / 時計=時刻 / 本と天球儀=客が話の糸口にする / 扉=客の出入り
import * as THREE from 'three';
import { clockFace, globeMap, stainedGlass, wallpaper } from './textures';
import type { Kit } from './kit';

export type RoomId = 'window' | 'library' | 'door';
export const rooms: Record<RoomId, { label: string }> = {
  window: { label: 'A 窓辺' },
  library: { label: 'B 書架' },
  door: { label: 'C 入口' },
};

export type Room = { group: THREE.Group; hour: THREE.Object3D; minute: THREE.Object3D };

const WALL = -2.4;

function wall(kit: Kit, group: THREE.Group, holes: THREE.Path[]): void {
  const shape = new THREE.Shape([new THREE.Vector2(-4, 0), new THREE.Vector2(4, 0), new THREE.Vector2(4, 5), new THREE.Vector2(-4, 5)]);
  shape.holes.push(...holes);
  const paper = wallpaper();
  paper.repeat.set(2.2, 2.2);
  kit.add(new THREE.Mesh(new THREE.ShapeGeometry(shape, 32), kit.textured(paper, 0.95)), 0, 0, WALL, group);
  kit.add(kit.box(8, 0.06, 0.06, kit.brass), 0, 0.98, WALL + 0.04, group);
  kit.add(kit.box(8, 0.98, 0.03, kit.darkWood), 0, 0.49, WALL + 0.015, group);
}

/** 上が丸い穴。x は中心、bottom は下端、spring は丸みが始まる高さ。 */
function arch(x: number, r: number, bottom: number, spring: number): THREE.Path {
  const p = new THREE.Path();
  p.moveTo(x - r, bottom); p.lineTo(x - r, spring); p.absarc(x, spring, r, Math.PI, 0, true); p.lineTo(x + r, bottom); p.lineTo(x - r, bottom);
  return p;
}

/** 窓。色ガラスは上の半円だけにして、下は町と天気が見える素通しにする。 */
function archWindow(kit: Kit, group: THREE.Group, x: number, r: number, bottom: number, spring: number): void {
  const frame = new THREE.Shape(arch(x, r + 0.08, bottom - 0.08, spring).getPoints(32));
  frame.holes.push(arch(x, r - 0.01, bottom, spring));
  kit.add(new THREE.Mesh(new THREE.ExtrudeGeometry(frame, { depth: 0.1, bevelEnabled: false, curveSegments: 32 }), kit.darkWood), 0, 0, WALL - 0.03, group);
  kit.add(kit.box(r * 2, 0.045, 0.05, kit.darkWood), x, spring, WALL + 0.03, group);
  kit.add(kit.box(0.035, spring - bottom, 0.04, kit.darkWood), x, (spring + bottom) / 2, WALL + 0.02, group);
  kit.add(kit.box(r * 2 + 0.28, 0.07, 0.2, kit.topWood), x, bottom - 0.07, WALL + 0.08, group);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(r, 32, 0, Math.PI), new THREE.MeshBasicMaterial({ map: stainedGlass(), transparent: true, opacity: 0.85 }));
  const uv = glass.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, (uv.getY(i) - 0.5) * 2);
  kit.add(glass, x, spring, WALL - 0.01, group);
}

/** 掛け時計。針は時間帯に合わせて回す。 */
function clock(kit: Kit, group: THREE.Group, x: number, y: number) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.028, 8, 32), kit.darkWood);
  kit.add(ring, x, y, WALL + 0.07, group);
  kit.add(new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), new THREE.MeshStandardMaterial({ map: clockFace() })), x, y, WALL + 0.06, group);
  const hand = (length: number, width: number) => {
    const pivot = kit.add(new THREE.Group(), x, y, WALL + 0.085, group);
    kit.add(kit.box(width, length, 0.008, kit.ink), 0, length / 2 - 0.012, 0, pivot);
    return pivot;
  };
  return { hour: hand(0.085, 0.022), minute: hand(0.135, 0.013) };
}

/** 本を立てて並べる。同じ色の続き物をまとめ、高さと奥行きをそろえる。 */
function books(kit: Kit, group: THREE.Group, x0: number, x1: number, y: number, seed: number): void {
  const colors = [0x8c3a30, 0x2f4f60, 0xa9823d, 0x4f6336, 0x5a3550, 0xbda77c];
  let x = x0;
  for (let set = seed; x < x1 - 0.06; set++) {
    const color = kit.mat(colors[(set * 5) % colors.length]);
    const height = 0.22 + ((set * 7) % 4) * 0.022;
    const count = 2 + ((set * 3) % 3);
    for (let i = 0; i < count && x < x1 - 0.05; i++, x += 0.05) {
      kit.add(kit.box(0.044, height, 0.15, color), x + 0.025, y + height / 2, WALL + 0.14, group);
      kit.add(kit.box(0.046, 0.012, 0.152, kit.brass), x + 0.025, y + height * 0.78, WALL + 0.14, group);
    }
    x += 0.012;
  }
}

/** 本棚。shelves は棚板の上面の高さ。 */
function bookcase(kit: Kit, group: THREE.Group, x: number, width: number, shelves: number[], top: number): void {
  const bottom = shelves[0] - 0.05;
  for (const side of [-1, 1]) kit.add(kit.box(0.05, top - bottom, 0.24, kit.darkWood), x + (side * width) / 2, (top + bottom) / 2, WALL + 0.12, group);
  for (const y of [...shelves, top]) kit.add(kit.box(width + 0.05, 0.04, 0.24, kit.topWood), x, y - 0.02, WALL + 0.13, group);
}

/** 天球儀 */
function globe(kit: Kit, group: THREE.Group, x: number, y: number): void {
  const brass = kit.brass;
  kit.add(kit.cylinder(0.09, 0.11, 0.03, kit.darkWood), x, y + 0.015, WALL + 0.17, group);
  kit.add(kit.cylinder(0.014, 0.02, 0.08, brass), x, y + 0.07, WALL + 0.17, group);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.13, 32, 20), new THREE.MeshStandardMaterial({ map: globeMap(), roughness: 0.5 }));
  kit.add(ball, x, y + 0.24, WALL + 0.17, group);
  const meridian = kit.add(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.009, 8, 40), brass), x, y + 0.24, WALL + 0.17, group);
  meridian.rotation.z = 0.4;
  const horizon = kit.add(new THREE.Mesh(new THREE.TorusGeometry(0.158, 0.012, 8, 40), brass), x, y + 0.24, WALL + 0.17, group);
  horizon.rotation.x = Math.PI / 2;
}

export function buildRoom(kit: Kit, id: RoomId): Room {
  const group = new THREE.Group();
  let hands: { hour: THREE.Object3D; minute: THREE.Object3D };

  if (id === 'window') {
    // 中央に窓、左右に腰高の本棚。左に天球儀、右に時計。
    wall(kit, group, [arch(0, 0.74, 1.3, 2.24)]);
    archWindow(kit, group, 0, 0.74, 1.3, 2.24);
    for (const side of [-1, 1]) {
      bookcase(kit, group, side * 1.2, 0.54, [0.9, 1.3], 1.7);
      books(kit, group, side * 1.2 - 0.24, side * 1.2 + 0.24, 0.9, side + 3);
      books(kit, group, side * 1.2 - 0.24, side * 1.2 + 0.24, 1.3, side + 6);
    }
    globe(kit, group, -1.2, 1.7);
    hands = clock(kit, group, 1.17, 2.3);
  } else if (id === 'library') {
    // 壁一面の書架。右上の区画だけ小窓。
    wall(kit, group, [arch(1.07, 0.27, 2.06, 2.44)]);
    const shelves = [0.94, 1.38, 1.82, 2.26];
    bookcase(kit, group, 0, 1.36, shelves, 2.74);
    for (const side of [-1, 1]) bookcase(kit, group, side * 1.07, 0.74, [0.94, 1.38], 1.82);
    shelves.forEach((y, i) => books(kit, group, -0.64, 0.64, y, i + 1));
    for (const side of [-1, 1]) { books(kit, group, side * 1.07 - 0.33, side * 1.07 + 0.33, 0.94, side + 5); books(kit, group, side * 1.07 - 0.33, side * 1.07 + 0.33, 1.38, side + 8); }
    globe(kit, group, -1.07, 1.82);
    archWindow(kit, group, 1.07, 0.27, 2.06, 2.44);
    hands = clock(kit, group, -1.07, 2.52);
  } else {
    // 右に扉(客が出入りする)、左に本棚、中央に時計。
    wall(kit, group, [arch(1.07, 0.3, 1.36, 2.22)]);
    const door = new THREE.Shape(arch(1.07, 0.43, 0, 2.22).getPoints(32));
    door.holes.push(arch(1.07, 0.3, 1.36, 2.22));
    kit.add(new THREE.Mesh(new THREE.ExtrudeGeometry(door, { depth: 0.08, bevelEnabled: false, curveSegments: 32 }), kit.topWood), 0, 0, WALL - 0.02, group);
    archWindow(kit, group, 1.07, 0.3, 1.36, 2.22);
    kit.add(new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), kit.brass), 0.74, 1.16, WALL + 0.12, group);
    kit.add(kit.box(0.02, 0.1, 0.16, kit.brass), 0.9, 2.76, WALL + 0.1, group);
    kit.add(new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.11, 20, 1, true), kit.brass), 0.9, 2.67, WALL + 0.18, group);
    bookcase(kit, group, -1.07, 0.68, [0.94, 1.38, 1.82], 2.26);
    [0.94, 1.38, 1.82].forEach((y, i) => books(kit, group, -1.37, -0.77, y, i + 2));
    globe(kit, group, -1.07, 2.26);
    hands = clock(kit, group, 0, 2.66);
  }
  return { group, ...hands };
}
