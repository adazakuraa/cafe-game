// 店の奥の壁。単位はおよそメートル。建具は実際にありうる寸法と作りにする。
// 窓=時刻と天気 / 時計=時刻 / 本と天球儀・星図=話の糸口 
import * as THREE from 'three';
import { clockFace, wallpaper } from './textures';
import type { Kit } from './kit';

export type Room = { group: THREE.Group; hour: THREE.Object3D; minute: THREE.Object3D; curtains: (open: number) => void };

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
  kit.add(kit.box(10, 0.16, 0.22, kit.darkWood), 0, 3.46, WALL + 0.11, group);
}

/** 窓枠と桟。欄間も素通しのガラスで、景色が見える。 */
function frame(kit: Kit, group: THREE.Group, o: Opening, panes: number): void {
  const { x, width, bottom, top } = o;
  const middle = (bottom + top) / 2;
  for (const side of [-1, 1]) kit.add(kit.box(0.08, top - bottom + 0.08, 0.12, kit.darkWood), x + side * (width / 2 + 0.02), middle, WALL + 0.02, group);
  for (const y of [bottom, top]) kit.add(kit.box(width + 0.12, 0.08, 0.12, kit.darkWood), x, y, WALL + 0.02, group);
  const transomY = top - 0.3;
  kit.add(kit.box(width, 0.055, 0.08, kit.darkWood), x, transomY, WALL + 0.02, group);
  for (let i = 1; i < panes; i++) kit.add(kit.box(0.045, top - bottom, 0.06, kit.darkWood), x - width / 2 + (width * i) / panes, middle, WALL, group);
  kit.add(kit.box(width, 0.025, 0.04, kit.darkWood), x, bottom + (transomY - bottom) * 0.62, WALL, group);
}

/** 返り値はカーテンの開きを変える関数。0 で閉まり、1 で房掛けに束ねた形 */
function window_(kit: Kit, group: THREE.Group, o: Opening, panes: number): (open: number) => void {
  const moves: ((open: number) => void)[] = [];
  frame(kit, group, o, panes);
  kit.add(kit.box(o.width + 0.22, 0.06, 0.2, kit.topWood), o.x, o.bottom - 0.05, WALL + 0.09, group);
  const cloth = kit.mat(0x8c3a30, { roughness: 1, side: THREE.DoubleSide });
  const rod = o.top + 0.12;
  const z = WALL + 0.15;
  kit.add(kit.cylinder(0.014, 0.014, o.width + 0.56, kit.brass), o.x, rod, z, group).rotation.z = Math.PI / 2;
  for (const side of [-1, 1]) {
    kit.add(new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), kit.brass), o.x + side * (o.width / 2 + 0.29), rod, z, group);
    const outer = o.x + side * (o.width / 2 + 0.22);
    const drape = curtain(cloth, side, outer, rod - 0.03, o.bottom - 0.16);
    drape.mesh.position.z = z;
    group.add(drape.mesh);
    // 共布の房掛けと房
    const tieY = rod - (rod - o.bottom + 0.16) * 0.64;
    const tie = kit.add(kit.box(0.17, 0.035, 0.1, kit.brass), outer - side * 0.075, tieY, z + 0.005, group);
    const tassel = kit.add(kit.cylinder(0.008, 0.026, 0.1, kit.brass), outer - side * 0.15, tieY - 0.065, z + 0.06, group);
    const rings = [0, 1, 2, 3].map((i) => kit.add(new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 6, 14), kit.brass), outer - side * (0.035 + i * 0.07), rod - 0.012, z, group));
    for (const ring of rings) ring.rotation.y = Math.PI / 2;
    moves.push((open) => {
      drape.set(open);
      tie.visible = tassel.visible = open > 0.97;
      rings.forEach((ring, i) => { ring.position.x = outer - side * (0.035 + i * THREE.MathUtils.lerp(0.29, 0.07, open)); });
    });
  }
  return (open) => moves.forEach((move) => move(open));
}

/** ひだのある布。房掛けの高さで絞り、その下は裾に向かって広がる。 */
function curtain(material: THREE.Material, side: number, outer: number, top: number, bottom: number): { mesh: THREE.Mesh; set: (open: number) => void } {
  const geometry = new THREE.PlaneGeometry(1, 1, 60, 40);
  const vertex = geometry.attributes.position;
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const grid = Array.from({ length: vertex.count }, (_, i) => [vertex.getX(i) + 0.5, 0.5 - vertex.getY(i)]); // u: 0=外側 1=内側、v: 0=上 1=裾
  const closed = Math.abs(outer) + 0.015; // 閉めると中央で少し重なる
  const set = (open: number) => grid.forEach(([u, v], i) => {
    const tied = v < 0.64 ? 0.33 - (0.33 - 0.14) * smooth(v / 0.64) ** 1.6 : 0.14 + 0.08 * Math.sqrt((v - 0.64) / 0.36);
    // 開くときは裾が少し遅れてついてくる
    const width = THREE.MathUtils.lerp(closed, tied, smooth(THREE.MathUtils.clamp(open * 1.25 - v * 0.25, 0, 1)));
    const depth = 0.022 + 0.022 * Math.min(1, v * 3);
    vertex.setXYZ(i, outer - side * u * width, top - v * (top - bottom) - Math.sin(u * Math.PI) * 0.035 * open * Math.max(0, 1 - Math.abs(v - 0.62) * 5), Math.sin(u * Math.PI * 8) * depth);
  });
  const update = (open: number) => { set(open); vertex.needsUpdate = true; geometry.computeVertexNormals(); };
  update(1);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false; // 形が変わるので、画面外の判定に使わせない
  return { mesh, set: update };
}

/** 掛け時計。針は時間帯に合わせて回す。 */
function clock(kit: Kit, group: THREE.Group, x: number, y: number) {
  kit.add(new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.03, 8, 32), kit.darkWood), x, y, WALL + 0.07, group);
  kit.add(new THREE.Mesh(new THREE.CircleGeometry(0.155, 32), new THREE.MeshStandardMaterial({ map: clockFace() })), x, y, WALL + 0.06, group);
  const hand = (length: number, width: number) => {
    const pivot = kit.add(new THREE.Group(), x, y, WALL + 0.085, group);
    kit.add(kit.box(width, length, 0.008, kit.ink), 0, length / 2 - 0.012, 0, pivot);
    return pivot;
  };
  return { hour: hand(0.078, 0.021), minute: hand(0.125, 0.013) };
}

/** 本を並べる。厚み、高さ、奥行きは一冊ずつ違い、ときどき傾く。 */
function books(kit: Kit, group: THREE.Group, x0: number, x1: number, y: number, seed: number): void {
  const colors = [0x8c3a30, 0x2f4f60, 0xa9823d, 0x4f6336, 0x5a3550, 0xbda77c, 0x3a3028, 0x9a6a4a];
  let n = Math.abs(seed) * 131 + 7;
  const random = () => (n = (n * 16807) % 2147483647) / 2147483647;
  let x = x0;
  while (x < x1 - 0.03) {
    const thick = Math.min(x1 - x, 0.02 + random() ** 1.7 * 0.065);
    const height = 0.22 + random() * 0.14;
    const depth = 0.14 + random() * 0.06;
    const color = kit.mat(colors[Math.floor(random() * colors.length)]);
    const leaning = random() > 0.88 && x + thick + 0.1 < x1;
    const book = kit.add(new THREE.Group(), x + thick / 2 + (leaning ? 0.05 : 0), y + (height / 2) * (leaning ? 0.96 : 1), WALL + 0.06 + depth / 2, group);
    kit.add(kit.box(thick - 0.004, height, depth, color), 0, 0, 0, book);
    if (random() > 0.5) kit.add(kit.box(thick - 0.002, 0.01, depth + 0.002, kit.brass), 0, height * (0.18 + random() * 0.2), 0, book);
    if (leaning) book.rotation.z = 0.24;
    x += thick + (leaning ? 0.1 : 0);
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

/** 渾天儀(輪を組んだ天球儀)。真鍮の子午線、赤道、黄道の輪の中心に小さな球。 */
function globe(kit: Kit, group: THREE.Group, x: number, y: number): void {
  const z = WALL + 0.19;
  const r = 0.155;
  const cy = y + 0.27;
  kit.add(kit.cylinder(0.085, 0.11, 0.03, kit.darkWood), x, y + 0.015, z, group);
  kit.add(kit.cylinder(0.012, 0.024, 0.09, kit.brass), x, y + 0.075, z, group);
  const ring = (radius: number, tube: number, rx: number, ry: number, rz: number) => {
    const m = kit.add(new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 8, 56), kit.brass), x, cy, z, group);
    m.rotation.set(rx, ry, rz);
    return m;
  };
  ring(r, 0.009, 0, 0, 0); // 子午線
  ring(r, 0.007, 0, Math.PI / 2.6, 0);
  ring(r * 0.96, 0.007, Math.PI / 2.3, 0, 0); // 地平
  ring(r * 0.9, 0.012, Math.PI / 2, -0.55, 0); // 黄道の帯
  ring(r * 0.52, 0.005, Math.PI / 1.7, 0.7, 0);
  kit.add(kit.cylinder(0.005, 0.005, r * 2.5, kit.brass), x, cy, z, group).rotation.z = -0.42; // 天の軸
  for (const side of [-1, 1]) kit.add(new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), kit.brass), x + side * Math.sin(0.42) * r * 1.25, cy + side * Math.cos(0.42) * r * 1.25, z, group);
  kit.add(new THREE.Mesh(new THREE.SphereGeometry(0.034, 20, 14), kit.mat(0x2f4a6a, { roughness: 0.35, metalness: 0.3 })), x, cy, z, group);
}

// 中央の大窓を、腰より高い本棚ではさむ。横は中央から ±1.4 が、どの端末でも必ず見える。
export function buildRoom(kit: Kit): Room {
  const group = new THREE.Group();
  const main: Opening = { x: 0, width: 1.5, bottom: 1.12, top: 2.8 } /* 窓の大きさはこれで固定 */;
  wall(kit, group, [main]);
  const curtains = window_(kit, group, main, 3);
  bookcase(kit, group, -2.4, -0.98, 1.92, 1);
  bookcase(kit, group, 0.98, 2.4, 1.92, 4);
  globe(kit, group, -1.14, 1.95);
  return { group, curtains, ...clock(kit, group, 1.23, 2.5) };
}
