/* 店員が手元を見下ろす視点のカウンター。道具は一つの台に並べ、カメラが横に移る。
   座標は台の上が y=0、右が +x、手前が +z。 */
import { kit, stage } from './stage3d.js';
import { liquid as makeLiquid, stream as makeStream, drops as makeDrops, bed as makeBed } from './liquid.js';
const { THREE, scene, camera, renderer, key, warm, table, wall, MAKE, std, brass, steel, darkWood, knobWood, glassMat, liquidMat, mesh, group, lathe, cyl, ring, liquid, beanGeo, grounds, tex } = kit;

import { MUGS, radiusAt } from './mugs.js';
import { makeExtras, AFTER, CREAM, milkPose } from './extras.js';
export { AFTER, CREAM, milkPose };

export const VW = 192, VH = 224;
kit.setSize(288, 336);
renderer.localClippingEnabled = true;
export const root = new THREE.Group();
root.position.y = -52;
scene.add(root);

/* 台を広げ、布を敷く */
table.scale.set(3, 2.6, 1);
table.position.z = 60;
table.material.map = table.material.map.clone();
table.material.map.wrapS = table.material.map.wrapT = THREE.RepeatWrapping;
table.material.map.repeat.set(2, 2);
wall.scale.set(3, 1.4, 1);
wall.position.set(0, 110, -230);
const clothTex = tex(256, 256, (g) => {
  g.fillStyle = '#c9b894'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 3) { g.fillStyle = i % 2 ? '#0000000c' : '#ffffff14'; g.fillRect(i, 0, 1, 256); g.fillRect(0, i, 256, 1); }
  g.fillStyle = '#3c5470'; for (const d of [14, 22]) { g.fillRect(0, d, 256, d === 14 ? 5 : 2); g.fillRect(0, 256 - d - 4, 256, d === 14 ? 5 : 2); }
});
const cloth = mesh(new THREE.BoxGeometry(232, 0.8, 120), std(0xffffff, { map: clothTex, roughness: 1 }), 31, 0.4, 14);
root.add(cloth);

/* ── 豆の瓶 ── */
export const JARS = [-172, -118, -64].map((x, i) => { const j = MAKE.jar(i); j.position.set(x, 0, -52); root.add(j); j.userData.lid = group(j.children[2], j.children[3]); root.add(j.userData.lid); return j; });

/* ── 箱型の手挽きミル。上のハンドルを水平に回す ── */
export const MILL = { x: -118, z: 62, r: 38, h: 92 };
const mill = group();
mill.position.set(MILL.x, 0, MILL.z);
root.add(mill);
const bowl = lathe([[7, 44], [9, 48], [20, 58], [25, 66], [26.5, 67], [26, 65], [19, 55], [8, 46]], new THREE.MeshStandardMaterial({ color: 0xb98a3e, metalness: 1, roughness: 0.34, side: THREE.DoubleSide }));
const drawer = group(mesh(new THREE.BoxGeometry(34, 2, 34), darkWood, 0, 7, 4), mesh(new THREE.BoxGeometry(40, 18, 3), knobWood, 0, 14, 21.5), mesh(new THREE.BoxGeometry(2, 12, 34), darkWood, -16, 13, 4), mesh(new THREE.BoxGeometry(2, 12, 34), darkWood, 16, 13, 4), mesh(new THREE.SphereGeometry(3, 16, 12), brass, 0, 14, 25));
const pile = grounds(260, 13, '#6a3818');
pile.position.set(0, 9, 4); pile.scale.set(1, 3, 1); drawer.add(pile);
const nut = group(cyl(7, 7, 5, brass, 0, 73, 0, 6), mesh(new THREE.BoxGeometry(3, 2, 6), steel, 0, 76, 7));
const arm = group(
  mesh(new THREE.BoxGeometry(MILL.r + 4, 2.6, 6), steel, MILL.r / 2, 81, 0), cyl(4, 4, 5, brass, 0, 81, 0), cyl(1.6, 1.6, 8, steel, MILL.r, 85, 0),
  lathe([[0, 86], [3.6, 87], [6, 93], [5, 99], [0, 101]], knobWood, 24));
arm.children[3].position.x = MILL.r;
mill.add(
  mesh(new THREE.BoxGeometry(62, 5, 62), darkWood, 0, 2.5), mesh(new THREE.BoxGeometry(52, 34, 46), darkWood, 0, 22, -2), mesh(new THREE.BoxGeometry(60, 5, 58), darkWood, 0, 41),
  bowl, drawer, mesh(new THREE.BoxGeometry(56, 2, 7), brass, 0, 68), cyl(2.2, 2.2, 32, steel, 0, 66, 0), nut, arm);
/* 瓶から飛んで来て、挽くと減る豆 */
const N = 64;
const beanMat = std(0x6a3012, { roughness: 0.4 });
const mbeans = new THREE.InstancedMesh(beanGeo, beanMat, N);
mbeans.castShadow = true; mbeans.frustumCulled = false;
root.add(mbeans);
const seats = Array.from({ length: N }, (_, i) => { const a = i * 2.4, lvl = i / N, r = 6 + Math.sqrt(((i * 37) % N) / N) * (2 + lvl * 9); return { x: Math.cos(a) * r, y: 50 + lvl * 9, z: Math.sin(a) * r, rx: i * 1.3, ry: i * 2.1 }; });
const o3 = new THREE.Object3D();

/* ── 湯沸かし ── */
const kettle = group(MAKE.kettle());
root.add(kettle);
const KREST = new THREE.Vector3(2, 7, -62);
const trivet = group(cyl(25, 27, 6, std(0x2a2523, { metalness: 0.6, roughness: 0.5 }), 0, 3, 0), ring(18, 1.4, std(0xff5a1c, { emissive: 0xff4a10, emissiveIntensity: 1.2 }), 6.4));
trivet.position.set(KREST.x, 0, KREST.z); root.add(trivet);
const hot = makeStream(root), brown = makeStream(root); export const drops = makeDrops(root);

/* ── フレンチプレス ── */
export const PRESS = { x: 62, z: 10, r: 27, lip: 100, line: 66 };
const press = group(); root.add(press);
const brew = makeLiquid(27, 3, 100), vol = brew.mesh;
const pglass = lathe([[0, 1], [28, 1], [30, 4], [30, 99], [31, 101]], glassMat);
const pframe = group(ring(30.8, 1.6, steel, 99), ring(30.8, 3, steel, 5), ring(30.9, 1.1, brass, PRESS.line));
for (const a of [0.9, 2.25, 4.03, 5.4]) pframe.add(mesh(new THREE.BoxGeometry(3, 96, 1.5), steel, Math.sin(a) * 31, 52, Math.cos(a) * 31));
const phandle = mesh(new THREE.TorusGeometry(30, 3.6, 14, 40, Math.PI), knobWood, 30, 58);
phandle.rotation.z = -Math.PI / 2; phandle.scale.set(1, 0.6, 1);
const lid = lathe([[29, 99], [32, 100], [30, 104], [12, 108.5], [0, 109]], steel);
const rod = group(cyl(1.7, 1.7, 100, steel, 0, 50, 0), cyl(26.5, 26.5, 2.4, steel, 0, 0, 0, 48), ring(25.5, 1, brass, 1.4), lathe([[0, 98], [6, 99], [9, 105], [6, 111], [0, 112]], knobWood, 32));
press.add(vol, pglass, pframe, phandle, lid, rod);
/* 浮いた粉のかたまり */
export const CLUMPS = Array.from({ length: 30 }, (_, i) => { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 30) * 23; return { x: Math.cos(a) * r, z: Math.sin(a) * r, wet: 0 }; });
const bed = makeBed(26.6, 8); press.add(bed.mesh);

/* ── 砂時計 ── */
const SAND = new THREE.Vector3(118, 0, -26);
const sandMat = std(0xe6c48c, { roughness: 1 });
const hg = group(cyl(15, 15, 4, darkWood, 0, 2, 0), cyl(15, 15, 4, darkWood, 0, 58, 0), lathe([[11, 4], [12, 16], [9, 25], [1.5, 31], [9, 37], [12, 46], [11, 56]], glassMat));
for (const a of [0.5, 2.6, 4.7]) hg.add(cyl(1.3, 1.3, 54, brass, Math.cos(a) * 13, 30, Math.sin(a) * 13));
const topS = liquid([[1.4, 32], [8.4, 37], [11.3, 46], [10.5, 55]], sandMat), botS = liquid([[10.5, 4.5], [11.3, 16], [8.4, 25]], sandMat), fall = cyl(0.5, 0.5, 26, sandMat, 0, 18, 0);
hg.add(topS, botS, fall); hg.position.copy(SAND); root.add(hg);

/* ── 陶器のマグ。内側の藍色の線が「八分目」 ── */
export const MUG = { x: -24, z: 24, line: 0.8, h: 46 };
const mug = group(), shape = group(); mug.add(shape);
const fillLine = mesh(new THREE.TorusGeometry(1, 0.035, 10, 64), std(0x3b6ea8)); fillLine.rotation.x = Math.PI / 2; mug.add(fillLine);
const cupful = makeLiquid(21.7, 4, 51);
let inner = MUGS[0].in;
/* マグを取り替える。液体も器の内側の形に合わせる */
export function setMug(i) { const d = MUGS[i]; inner = d.in; shape.clear(); shape.add(...d.make()); cupful.mesh.geometry = new THREE.LatheGeometry([...inner.map(([x, y]) => new THREE.Vector2(Math.max(0, x - 0.3), y - 27.5)), new THREE.Vector2(0, inner.at(-1)[1] - 27.5)], 64); }
setMug(0);
mug.add(cupful.mesh); mug.position.set(MUG.x, 0, MUG.z); root.add(mug);

/* ── 客 ── */
const guest = new THREE.Mesh(new THREE.PlaneGeometry(96, 128), new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.5, toneMapped: false }));
guest.position.set(MUG.x, 52, -95); guest.visible = false; root.add(guest);
export function setGuest(canvas) {
  const t = new THREE.CanvasTexture(canvas); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace;
  guest.material.map?.dispose(); guest.material.map = t; guest.material.needsUpdate = true;
}

/* ── カメラ ── */
export const rigs = {}; // プレスを使わない淹れ方(rigs.js)が自分を登録する
export const VIEWS = {
  bean: [[-118, 30, -4], 500, 42], mill: [[-112, 46, 52], 340, 52], pour: [[42, 50, -14], 430, 44],
  press: [[66, 92, 0], 500, 26], serve: [[-21, 46, 20], 330, 50], end: [[-24, 34, 0], 520, 20],
  cream: [[-23, 46, 22], 300, 82], brandy: [[-20, 58, 20], 330, 40], flame: [[-22, 56, 20], 300, 36],
};
const cam = { t: new THREE.Vector3(...VIEWS.bean[0]), d: VIEWS.bean[1], p: VIEWS.bean[2] };
camera.fov = 24; camera.aspect = VW / VH; camera.near = 50; camera.far = 2000;
export function moveCamera(name, dt, snap) {
  const [t, d, p] = VIEWS[name], k = snap ? 1 : 1 - Math.exp(-dt * 4.5);
  cam.t.lerp(new THREE.Vector3(...t), k); cam.d += (d - cam.d) * k; cam.p += (p - cam.p) * k;
  const a = (cam.p * Math.PI) / 180;
  camera.position.set(cam.t.x, cam.t.y - 52 + Math.sin(a) * cam.d, cam.t.z + Math.cos(a) * cam.d);
  camera.lookAt(cam.t.x, cam.t.y - 52, cam.t.z);
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  key.position.set(cam.t.x - 90, 160, cam.t.z + 130); key.target.position.set(cam.t.x, -20, cam.t.z); key.target.updateMatrixWorld();
}
const v3 = new THREE.Vector3(), ray = new THREE.Raycaster();
/* 台の座標 → 画面、画面 → 高さ y の水平面 */
export function project(x, y, z) { v3.set(x, y - 52, z).project(camera); return { x: ((v3.x + 1) / 2) * VW, y: ((1 - v3.y) / 2) * VH }; }
export function pick(sx, sy, y) {
  ray.setFromCamera(new THREE.Vector2((sx / VW) * 2 - 1, 1 - (sy / VH) * 2), camera);
  const { origin: o, direction: d } = ray.ray, t = (y - 52 - o.y) / d.y;
  return { x: o.x + d.x * t, z: o.z + d.z * t };
}

/* ── 傾けたプレス:口の位置と水面の高さから、こぼれ出る勢いが決まる ── */
let restX = PRESS.x; // 注ぐ前はマグのすぐ横に寄せる
export function tiltPose(theta, water) {
  const c = Math.cos(theta), s = Math.sin(theta), k = THREE.MathUtils.smoothstep(theta, 0, 0.5);
  /* 口(-30,100)がマグの真上に来るように持ち上げる */
  const lipX = -30 * c - 100 * s, lipY = -30 * s + 100 * c;
  const x = THREE.MathUtils.lerp(restX, MUG.x + 13 - lipX, k), y = THREE.MathUtils.lerp(0, 76 - lipY, k), z = THREE.MathUtils.lerp(PRESS.z, MUG.z, k);
  const surf = y + water * c, lip = y + lipY;
  return { x, y, z, surf: Math.min(surf, lip + 3), lip, over: surf - lip, lipX: x + lipX };
}

const COL = ['#7a3f18', '#4a200c', '#241006'];
const WATER = new THREE.Color('#a9bcb8'), tmpC = new THREE.Color();
const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), tip0 = new THREE.Vector3(); let wasHot = false, wasBrown = false, lastSurf = 0, lastTilt = 0;
export const events = {};
function splash(p, y, col, o, r) { const a = Math.random() * 6.28, v = 14 + Math.random() * 22; if (Math.hypot(p.x + Math.cos(a) * v * 0.16 - o.x, p.z + Math.sin(a) * v * 0.16 - o.z) < r) drops.add(p.x, y + 1, p.z, Math.cos(a) * v, 50 + Math.random() * 60, Math.sin(a) * v, 0.45 + Math.random() * 0.5, col, y); }
export const extras = makeExtras(root, MUG, cupful, splash);
const milkCol = new THREE.Color('#b07c4c'), milkThin = new THREE.Color('#cf9f70');
/* G はゲームの状態。これを写して描く */
export function render(G, dt, t) {
  const ss = G.step, after = AFTER.includes(ss);
  stage.begin(0);
  /* 蓋を外して台に置き、瓶をミルの上で傾け、終わったら戻して蓋をする */
  const sm = (a, b) => THREE.MathUtils.smoothstep(G.beanT, a, b);
  JARS.forEach((j, i) => {
    const on = G.bean === i && G.beanT < 1, o = on ? sm(0, 0.16) * (1 - sm(0.86, 1)) : 0, m = on ? sm(0.14, 0.34) * (1 - sm(0.72, 0.9)) : 0, tip = on ? sm(0.24, 0.4) * (1 - sm(0.68, 0.82)) : 0, x0 = [-172, -118, -64][i];
    j.position.set(x0 + (MILL.x - x0) * m, m * 120, -52 + m * (MILL.z - 18 - 56 + 52)); j.rotation.x = tip * 1.95;
    const l = j.userData.lid; l.position.set(x0, -58 * o + Math.sin(Math.min(1, o) * Math.PI) * 46, -52 + o * 40); l.visible = ss !== 'end';
  });
  /* 豆 */
  beanMat.color.set(kit.ROAST[G.bean ?? 1]);
  const left = Math.ceil(N * (1 - G.ground));
  for (let i = 0; i < N; i++) {
    /* 瓶の口からこぼれ、奥側を通って漏斗に落ち、底から積もる */
    const s = seats[i], p = G.bean === null ? 0 : Math.max(0, Math.min(1, (G.beanT - 0.36 - (i / N) * 0.34) / 0.13));
    const sx = MILL.x + Math.cos(i * 5.1) * 9, sz = MILL.z - 17 + Math.sin(i * 3.7) * 4, a = Math.min(1, p / 0.7), b = Math.max(0, (p - 0.7) / 0.3), restY = Math.max(49, s.y - G.ground * 10);
    o3.position.set(sx + (MILL.x + s.x - sx) * b, p < 0.7 ? 98 - a * a * 34 : 64 + (restY - 64) * b, sz + (MILL.z + s.z - sz) * b);
    o3.rotation.set(s.rx + p * 5 + G.crank * 0.15, s.ry + p * 4, 0); o3.scale.setScalar(p <= 0 || i >= left ? 0 : 4); o3.updateMatrix(); mbeans.setMatrixAt(i, o3.matrix);
  }
  mbeans.instanceMatrix.needsUpdate = true;
  /* ミル */
  arm.rotation.y = -G.angle; nut.rotation.y = -0.7 + G.grind * 0.7;
  drawer.position.z += ((G.ground >= 1 ? 26 : 0) - drawer.position.z) * 0.15;
  pile.material.color.set(COL[G.bean ?? 1]); pile.visible = G.ground > 0.1; pile.scale.set(1, 0.5 + G.ground * 3.4, 1);
  /* 湯沸かし。口先が指の少し横に来て、湯は弧を描いて指の所に落ちる */
  const k = kettle;
  if (G.pouring) { k.position.lerp(v3.set(G.px + 45, 108, G.pz), 0.35); k.rotation.z += (0.3 - k.rotation.z) * 0.25; }
  else if (ss === 'pour' && G.px !== null) { k.position.lerp(v3.set(G.px + 48, 116, G.pz), 0.2); k.rotation.z += (0 - k.rotation.z) * 0.25; }
  else { k.position.lerp(KREST, 0.15); k.rotation.z *= 0.7; }
  trivet.children[1].material.emissiveIntensity = ss === 'bean' || ss === 'mill' ? 1.6 : 0.1;
  const surfaceY = 6 + G.water * (PRESS.line - 6), kx = Math.cos(k.rotation.z), ks = Math.sin(k.rotation.z);
  const tip = tmpA.set(k.position.x - 37 * kx - 31 * ks, k.position.y - 37 * ks + 31 * kx, k.position.z);
  hot.update(G.pouring, tip, tmpB.set(G.px ?? 0, surfaceY, G.pz), 2.5, dt, t);
  hot.u.col.value.set('#9fb9bd'); hot.u.rimc.value.set('#eef8fa'); hot.u.a.value = 0.34;
  if (hot.landed) {
    brew.u.hit.value.set(hot.p1.x, 0, hot.p1.z); brew.slosh.amp += (1 - brew.slosh.amp) * Math.min(1, dt * 9); brew.slosh.vx += (PRESS.x - hot.p1.x) * dt * 0.1 + (Math.random() - 0.5) * dt * 3; brew.slosh.vz += (Math.random() - 0.5) * dt * 3;
    if (Math.random() < dt * 22) splash(hot.p1, surfaceY, '#cfe0e0', PRESS, 25);
  }
  /* 切れ際に、口先からしずくが落ちる */
  if (wasHot && !G.pouring) for (let n = 0; n < 3; n++) setTimeout(() => drops.add(tip0.x, tip0.y - 2, tip0.z, 0, 0, 0, 1.15 - n * 0.2, '#dcecee', lastSurf, () => { brew.slosh.amp = Math.max(brew.slosh.amp, 0.4); events.drip?.(); }), 130 + n * 210);
  wasHot = G.pouring; tip0.copy(tip); lastSurf = surfaceY;
  /* プレス */
  restX += ((ss === 'serve' ? 38 : PRESS.x) - restX) * (ss === 'bean' ? 1 : 0.1);
  const vol_ = G.pot === null ? surfaceY : G.pot, pose = tiltPose(G.tilt, vol_);
  press.position.set(pose.x, pose.y, pose.z); press.rotation.z = G.tilt;
  const c = COL[G.bean ?? 1], ax = pose.x - vol_ * Math.sin(G.tilt);
  const spin = (G.tilt - lastTilt) / Math.max(dt, 0.004); lastTilt = G.tilt; brew.slosh.vx += spin * dt * 3.2; brew.slosh.vx += (G.v || 0) * (Math.random() - 0.5) * dt * 6;
  if (G.step === 'press' && G.v > 0.9) brew.slosh.amp = Math.max(brew.slosh.amp, 0.5);
  brew.set(ax, pose.surf - 52, pose.z, dt, t);
  const done = ss === 'serve' || after || ss === 'end'; brew.u.ext.value = done ? 1.3 : ss === 'press' ? Math.min(1.3, 0.34 + G.steep * 0.95 + G.plunge * 0.5) : 0.1 + G.water * 0.22;
  brew.u.thin.value.set(['#b9743a', '#a25a28', '#8a4520'][G.bean ?? 1]); brew.u.deep.value.set(c).multiplyScalar(0.8);
  const tint = done ? 1 : ss === 'press' ? 1 : Math.min(1, 0.55 + G.water * 0.45); brew.u.thin.value.lerpColors(WATER, tmpC.copy(brew.u.thin.value), tint);
  brew.u.span.value = Math.max(8, vol_); brew.u.foam.value = ss === 'pour' ? 0.5 : ss === 'press' ? 0.5 * (1 - G.plunge) : done ? 0.5 : 0.9 * (1 - G.plunge * 0.6);
  vol.visible = G.water > 0.02 && ss !== 'end';
  const late = ss === 'press' || done;
  /* 粉はガスをふくんで湯に浮き、厚い層になる。押すと網の下について沈む */
  bed.mesh.visible = G.ground >= 1 && G.beanT >= 1 && !done;
  bed.mesh.position.y = Math.min(surfaceY + 0.6, surfaceY - G.plunge * (surfaceY - 12)) - 2.6 + (G.water < 0.02 ? 3 : 0);
  bed.paint(CLUMPS); bed.u.t.value = t; bed.u.bloom.value = THREE.MathUtils.smoothstep(G.water, 0.12, 0.6) * (ss === 'press' ? 1 - G.steep * 0.5 : 1); bed.u.dark.value = ss === 'press' ? G.steep : 0;
  bed.u.hit.value.set(hot.p1.x, 0, hot.p1.z); bed.u.amp.value = Math.min(1, brew.slosh.amp);
  bed.u.dry.value.set(['#b07a48', '#8f5a34', '#6a4028'][G.bean ?? 1]); bed.u.damp.value.set(['#6b4022', '#4f2c18', '#3a2014'][G.bean ?? 1]);
  lid.visible = rod.visible = late; lid.position.y = rod.visible ? (1 - G.lid) * 40 : 0;
  rod.position.y = surfaceY + 2 - G.plunge * (surfaceY - 12) + (1 - G.lid) * 40;
  /* 砂時計 */
  topS.set(0.95 * (1 - G.steep)); botS.set(0.06 + 0.84 * G.steep); fall.visible = ss === 'press' && G.timeAt === null && G.steep < 1;
  hg.visible = ss !== 'end';
  /* マグ */
  const f = Math.min(1.02, G.mug), cupY = 4 + f * MUG.h; cupful.mesh.visible = f > 0.01;
  /* 口から前へ飛び出し、マグの中ほどに落ちる */
  const pouring = ss === 'serve' && G.flow > 0.02;
  brown.update(pouring, tmpA.set(pose.lipX + 0.5, pose.lip - 1, MUG.z), tmpB.set(pose.lipX - 4 - G.flow * 9, cupY, MUG.z), 1 + G.flow * 2.6, dt, t);
  brown.u.col.value.set(c).multiplyScalar(0.7); brown.u.rimc.value.set('#a85a24'); brown.u.a.value = 0.86;
  if (brown.landed) { cupful.u.hit.value.set(brown.p1.x, 0, brown.p1.z); cupful.slosh.amp += (1 - cupful.slosh.amp) * Math.min(1, dt * 9); cupful.slosh.vx += (Math.random() - 0.35) * dt * 4; cupful.slosh.vz += (Math.random() - 0.5) * dt * 4; if (Math.random() < dt * 20) splash(brown.p1, cupY, '#7a3d18', MUG, 19); }
  if (wasBrown && !pouring) for (let n = 0; n < 2; n++) drops.add(pose.lipX - 1, pose.lip - 2 + n * 7, MUG.z, -12, -20 * n, 0, 1.2 - n * 0.3, '#6a3212', cupY, () => { cupful.slosh.amp = Math.max(cupful.slosh.amp, 0.45); events.drip?.(); });
  wasBrown = pouring;
  cupful.set(MUG.x, cupY - 52, MUG.z, dt, t); cupful.u.ext.value = 1.2; cupful.u.thin.value.set('#a8602a'); cupful.u.deep.value.set(c).multiplyScalar(0.5); cupful.u.foam.value = ss === 'end' ? 0.45 : 0.65; cupful.u.span.value = 40;
  const mk = G.milk / Math.max(0.001, G.mug); if (mk > 0) { const a = Math.min(1, Math.pow(mk, 0.7) * 1.25); cupful.u.deep.value.lerp(milkCol, a); cupful.u.thin.value.lerp(milkThin, a); }
  if (G.menu === 'wiener' && ss !== 'serve') cupful.u.foam.value = 0.2;
  const ly = 4 + G.line * MUG.h; fillLine.position.y = ly; fillLine.scale.set(radiusAt(inner, ly) - 0.2, radiusAt(inner, ly) - 0.2, 18); cupful.u.R.value = radiusAt(inner, cupY) - 0.3;
  drops.update(dt);
  for (const o of [...JARS, mill, press]) o.visible = ss !== 'end'; kettle.visible = trivet.visible = ss !== 'end'; cloth.visible = ss !== 'end';
  guest.visible = ss === 'end';
  const own = rigs[G.menu]; mug.visible = !own; for (const r of Object.values(rigs)) r.group.visible = r === own;
  if (own) { for (const o of [mill, press, kettle, trivet, hg, mbeans]) o.visible = false; own.render(dt, t); } else mbeans.visible = true;
  extras.update(G, cupY, dt, t);
  stage.end();
}
