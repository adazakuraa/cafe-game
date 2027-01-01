// 店の奥の壁の候補。単位はおよそメートル。建具は実際にありうる寸法と作りにする。
// 窓=時刻と天気 / 時計=時刻 / 本と天球儀・星図=話の糸口 / 品書き=注文 / 扉=出入り / 壁の灯り=照明
import * as THREE from 'three';
import { menu, menuTitle, openSign } from '../data/menu';
import { clockFace, globeMap, menuBoard, signBoard, transom, wallpaper } from './textures';
import type { Kit } from './kit';

export type RoomId = 'window' | 'library' | 'door';
export const rooms: Record<RoomId, { label: string }> = {
  window: { label: 'A 窓辺' },
  library: { label: 'B 書架' },
  door: { label: 'C 入口' },
};

export type Room = { group: THREE.Group; hour: THREE.Object3D; minute: THREE.Object3D };

const WALL = -2.4;
type Opening = { x: number; width: number; bottom: number; top: number };

/** 壁と腰板と天井の梁。openings は窓や扉の穴。 */
function wall(kit: Kit, group: THREE.Group, openings: Opening[]): void {
  const shape = new THREE.Shape([new THREE.Vector2(-5, 0), new THREE.Vector2(5, 0), new THREE.Vector2(5, 5), new THREE.Vector2(-5, 5)]);
  for (const { x, width, bottom, top } of openings) {
    const [l, r] = [x - width / 2, x + width / 2];
    shape.holes.push(new THREE.Path([new THREE.Vector2(l, bottom), new THREE.Vector2(r, bottom), new THREE.Vector2(r, top), new THREE.Vector2(l, top)]));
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
  kit.add(kit.box(10, 0.16, 0.22, kit.darkWood), 0, 3.22, WALL + 0.11, group);
}

/** 窓枠と桟。上の欄間だけ色ガラス。 */
function frame(kit: Kit, group: THREE.Group, o: Opening, panes: number): void {
  const { x, width, bottom, top } = o;
  const middle = (bottom + top) / 2;
  for (const side of [-1, 1]) kit.add(kit.box(0.08, top - bottom + 0.08, 0.12, kit.darkWood), x + side * (width / 2 + 0.02), middle, WALL + 0.02, group);
  for (const y of [bottom, top]) kit.add(kit.box(width + 0.12, 0.08, 0.12, kit.darkWood), x, y, WALL + 0.02, group);
  const transomY = top - 0.3;
  kit.add(kit.box(width, 0.055, 0.08, kit.darkWood), x, transomY, WALL + 0.02, group);
  for (let i = 1; i < panes; i++) kit.add(kit.box(0.045, transomY - bottom, 0.06, kit.darkWood), x - width / 2 + (width * i) / panes, (bottom + transomY) / 2, WALL, group);
  kit.add(kit.box(width, 0.025, 0.04, kit.darkWood), x, bottom + (transomY - bottom) * 0.62, WALL, group);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(width, 0.27), new THREE.MeshBasicMaterial({ map: transom(Math.max(3, Math.round(width / 0.22))), transparent: true, opacity: 0.85 }));
  kit.add(glass, x, top - 0.15, WALL - 0.01, group);
}

function window_(kit: Kit, group: THREE.Group, o: Opening, panes: number, curtains = true): void {
  frame(kit, group, o, panes);
  kit.add(kit.box(o.width + 0.22, 0.06, 0.2, kit.topWood), o.x, o.bottom - 0.05, WALL + 0.09, group);
  if (!curtains) return;
  const cloth = kit.mat(0x8c3a30, { roughness: 1, side: THREE.DoubleSide });
  const height = o.top - o.bottom;
  kit.add(kit.cylinder(0.014, 0.014, o.width + 0.4, kit.brass), o.x, o.top + 0.1, WALL + 0.13, group).rotation.z = Math.PI / 2;
  for (const side of [-1, 1]) {
    // 途中を紐で束ねたカーテン
    const s = new THREE.Shape([
      new THREE.Vector2(0, 0), new THREE.Vector2(0.26, 0), new THREE.Vector2(0.1, -height * 0.62),
      new THREE.Vector2(0.19, -height - 0.08), new THREE.Vector2(0, -height - 0.08),
    ]);
    const curtain = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }), cloth);
    curtain.scale.x = -side;
    kit.add(curtain, o.x + side * (o.width / 2 + 0.14), o.top + 0.09, WALL + 0.1, group);
    kit.add(kit.box(0.14, 0.045, 0.07, kit.brass), o.x + side * (o.width / 2 + 0.08), o.top + 0.09 - height * 0.62, WALL + 0.13, group);
  }
}

/** ガラス入りの扉と、来客を知らせる鈴。 */
function door(kit: Kit, group: THREE.Group, o: Opening): void {
  const { x, width } = o;
  frame(kit, group, o, 2);
  const leaf = new THREE.Shape([new THREE.Vector2(-width / 2, 0), new THREE.Vector2(width / 2, 0), new THREE.Vector2(width / 2, o.bottom), new THREE.Vector2(-width / 2, o.bottom)]);
  kit.add(new THREE.Mesh(new THREE.ExtrudeGeometry(leaf, { depth: 0.06, bevelEnabled: false }), kit.topWood), x, 0, WALL - 0.03, group);
  for (const side of [-1, 1]) kit.add(kit.box(0.08, o.bottom, 0.12, kit.darkWood), x + side * (width / 2 + 0.02), o.bottom / 2, WALL + 0.02, group);
  kit.add(kit.box(width - 0.2, 0.4, 0.02, kit.darkWood), x, 0.68, WALL + 0.04, group);
  kit.add(kit.cylinder(0.018, 0.018, 0.34, kit.brass), x - width / 2 + 0.11, o.bottom + 0.22, WALL + 0.11, group);
  for (const dx of [-0.09, 0.09]) kit.add(kit.box(0.006, 0.2, 0.006, kit.ink), x + 0.06 + dx, o.bottom + 0.66, WALL + 0.07, group);
  kit.add(new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshStandardMaterial({ map: signBoard(openSign) })), x + 0.06, o.bottom + 0.49, WALL + 0.08, group);
  kit.add(kit.box(0.02, 0.02, 0.2, kit.brass), x - 0.18, o.top + 0.17, WALL + 0.1, group);
  kit.add(new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.1, 20, 1, true), kit.brass), x - 0.18, o.top + 0.1, WALL + 0.19, group);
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

/** 壁の灯り */
function sconce(kit: Kit, group: THREE.Group, x: number, y: number): void {
  kit.add(kit.box(0.09, 0.16, 0.03, kit.brass), x, y - 0.06, WALL + 0.02, group);
  kit.add(kit.box(0.025, 0.025, 0.14, kit.brass), x, y - 0.06, WALL + 0.09, group);
  kit.add(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.095, 0.13, 20, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xf2d9a0, emissive: 0xffb45c, emissiveIntensity: 0.55, side: THREE.DoubleSide })), x, y + 0.03, WALL + 0.16, group);
  const light = new THREE.PointLight(0xffb060, 0.7, 2, 1.8);
  light.position.set(x, y, WALL + 0.35);
  group.add(light);
}

/** 額。中身は品書きか星図。 */
function picture(kit: Kit, group: THREE.Group, x: number, y: number, w: number, h: number, map: THREE.Texture): void {
  kit.add(kit.box(w + 0.08, h + 0.08, 0.035, kit.darkWood), x, y, WALL + 0.02, group);
  kit.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, roughness: 0.9 })), x, y, WALL + 0.042, group);
}
const menuPicture = (kit: Kit, group: THREE.Group, x: number, y: number) => picture(kit, group, x, y, 0.42, 0.63, menuBoard(menuTitle, menu));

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

export function buildRoom(kit: Kit, id: RoomId): Room {
  const group = new THREE.Group();
  let hands: { hour: THREE.Object3D; minute: THREE.Object3D };
  // 画面の広い端末でだけ見える、さらに外側の窓
  const outer: Opening[] = [-1, 1].map((side) => ({ x: side * 2.75, width: 0.9, bottom: 1.15, top: 2.7 }));

  if (id === 'window') {
    // 中央に大きな三連窓。左に本棚と天球儀、右に時計と品書き。
    const main: Opening = { x: 0, width: 1.86, bottom: 1.12, top: 2.72 };
    wall(kit, group, [main, ...outer]);
    window_(kit, group, main, 3);
    for (const o of outer) window_(kit, group, o, 2, false);
    bookcase(kit, group, -1.86, -1.26, 1.9, 1);
    globe(kit, group, -1.46, 1.93);
    sconce(kit, group, -1.5, 2.68);
    hands = clock(kit, group, 1.42, 2.52);
    menuPicture(kit, group, 1.42, 1.72);
  } else if (id === 'library') {
    // 左は作り付けの本棚、右は掃き出しに近い大きさの二連窓。
    const main: Opening = { x: 1.24, width: 0.92, bottom: 1.12, top: 2.72 };
    wall(kit, group, [main, outer[0]]);
    window_(kit, group, main, 2);
    window_(kit, group, outer[0], 2, false);
    bookcase(kit, group, -1.9, 0.5, 2.28, 2);
    globe(kit, group, -1.45, 2.31);
    hands = clock(kit, group, -0.4, 2.68);
    sconce(kit, group, 0.4, 2.62);
    bookcase(kit, group, 1.98, 2.9, 2.28, 5);
  } else {
    // 左に窓、中央に腰高の本棚と時計、右に入口の扉。
    const main: Opening = { x: -1.3, width: 0.86, bottom: 1.12, top: 2.72 };
    const entrance: Opening = { x: 1.27, width: 0.86, bottom: 1.15, top: 2.5 };
    wall(kit, group, [main, { ...entrance, bottom: 0 }, outer[0]]);
    window_(kit, group, main, 2);
    window_(kit, group, outer[0], 2, false);
    door(kit, group, entrance);
    bookcase(kit, group, -0.6, 0.64, 1.52, 3);
    globe(kit, group, 0.5, 1.55);
    hands = clock(kit, group, 0, 2.66);
    picture(kit, group, -0.52, 2.14, 0.3, 0.45, menuBoard(menuTitle, menu));
    sconce(kit, group, 0.54, 2.5);
    sconce(kit, group, 2.02, 2.2);
    bookcase(kit, group, 2.2, 2.9, 1.9, 7);
  }
  return { group, ...hands };
}
