/* 店員が手元を見下ろす視点のカウンター。道具は一つの台に並べ、カメラが横に移る。
   座標は台の上が y=0、右が +x、手前が +z。 */
import { kit, stage } from './stage3d.js';
const { THREE, scene, camera, renderer, key, warm, table, wall, MAKE, std, brass, steel, darkWood, knobWood, glassMat, liquidMat, mesh, group, lathe, cyl, ring, liquid, beanGeo, grounds, tex } = kit;

export const VW = 192, VH = 224;
kit.setSize(288, 336);
renderer.localClippingEnabled = true;
const root = new THREE.Group();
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
const cloth = mesh(new THREE.BoxGeometry(190, 0.8, 120), std(0xffffff, { map: clothTex, roughness: 1 }), 52, 0.4, 14);
root.add(cloth);

/* ── 豆の瓶 ── */
export const JARS = [-172, -118, -64].map((x, i) => { const j = MAKE.jar(i); j.position.set(x, 0, -52); root.add(j); return j; });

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
const seats = Array.from({ length: N }, (_, i) => { const a = i * 2.4, lvl = i / N, r = Math.sqrt(((i * 37) % N) / N) * (8 + lvl * 13); return { x: Math.cos(a) * r, y: 50 + lvl * 15, z: Math.sin(a) * r, rx: i * 1.3, ry: i * 2.1 }; });
const o3 = new THREE.Object3D();

/* ── 湯沸かし ── */
const kettle = group(MAKE.kettle());
root.add(kettle);
const KREST = new THREE.Vector3(2, 7, -62);
const trivet = group(cyl(25, 27, 6, std(0x2a2523, { metalness: 0.6, roughness: 0.5 }), 0, 3, 0), ring(18, 1.4, std(0xff5a1c, { emissive: 0xff4a10, emissiveIntensity: 1.2 }), 6.4));
trivet.position.set(KREST.x, 0, KREST.z); root.add(trivet);
const stream = cyl(1, 0.8, 1, new THREE.MeshStandardMaterial({ color: 0xd8f0f6, roughness: 0.1, emissive: 0x6a8890, emissiveIntensity: 0.5 }), 0, 0, 0, 12);
stream.castShadow = false; root.add(stream);

/* ── フレンチプレス ── */
export const PRESS = { x: 62, z: 10, r: 27, lip: 100, line: 66 };
const press = group(); root.add(press);
const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
const inMat = new THREE.MeshStandardMaterial({ color: 0x3a1c0c, roughness: 0.3, side: THREE.FrontSide, clippingPlanes: [plane] });
/* 内側の面を明るめの無地で塗ると、切り口が水面に見える */
const capMat = new THREE.MeshBasicMaterial({ color: 0x5a3018, side: THREE.BackSide, clippingPlanes: [plane] });
const volGeo = new THREE.CylinderGeometry(27, 27, 97, 48);
const vol = group(mesh(volGeo, inMat, 0, 51.5), mesh(volGeo, capMat, 0, 51.5));
vol.children.forEach((m) => { m.castShadow = false; m.receiveShadow = false; });
const pglass = lathe([[0, 1], [28, 1], [30, 4], [30, 99], [31, 101]], glassMat);
const pframe = group(ring(30.8, 1.6, steel, 99), ring(30.8, 3, steel, 5), ring(30.9, 1.1, brass, PRESS.line));
for (const a of [0.9, 2.25, 4.03, 5.4]) pframe.add(mesh(new THREE.BoxGeometry(3, 96, 1.5), steel, Math.sin(a) * 31, 52, Math.cos(a) * 31));
const phandle = mesh(new THREE.TorusGeometry(30, 3.6, 14, 40, Math.PI), knobWood, 30, 58);
phandle.rotation.z = -Math.PI / 2; phandle.scale.set(1, 0.6, 1);
const lid = lathe([[0, 109], [12, 108.5], [30, 104], [32, 100], [29, 99]], steel);
const rod = group(cyl(1.7, 1.7, 100, steel, 0, 50, 0), cyl(26.5, 26.5, 2.4, steel, 0, 0, 0, 48), ring(25.5, 1, brass, 1.4), lathe([[0, 98], [6, 99], [9, 105], [6, 111], [0, 112]], knobWood, 32));
press.add(vol, pglass, pframe, phandle, lid, rod);
/* 浮いた粉のかたまり */
export const CLUMPS = [];
for (let i = 0; i < 30; i++) {
  const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 30) * 23;
  const m = mesh(new THREE.DodecahedronGeometry(6.2, 0), std(0x9a6a40, { roughness: 1, flatShading: true }));
  m.scale.y = 0.5; m.castShadow = false; m.rotation.y = i;
  press.add(m);
  CLUMPS.push({ m, x: Math.cos(a) * r, z: Math.sin(a) * r, wet: 0, sunk: 0 });
}
const foam = mesh(new THREE.CylinderGeometry(26.6, 26.6, 1, 48), std(0xc08a50, { roughness: 0.8 })); foam.castShadow = false; press.add(foam);

/* ── 匙 ── */
const spoon = MAKE.spoon(0); root.add(spoon);

/* ── 砂時計 ── */
const SAND = new THREE.Vector3(118, 0, -26);
const sandMat = std(0xe6c48c, { roughness: 1 });
const hg = group(cyl(15, 15, 4, darkWood, 0, 2, 0), cyl(15, 15, 4, darkWood, 0, 58, 0), lathe([[11, 4], [12, 16], [9, 25], [1.5, 31], [9, 37], [12, 46], [11, 56]], glassMat));
for (const a of [0.5, 2.6, 4.7]) hg.add(cyl(1.3, 1.3, 54, brass, Math.cos(a) * 13, 30, Math.sin(a) * 13));
const topS = liquid([[1.4, 32], [8.4, 37], [11.3, 46], [10.5, 55]], sandMat), botS = liquid([[10.5, 4.5], [11.3, 16], [8.4, 25]], sandMat), fall = cyl(0.5, 0.5, 26, sandMat, 0, 18, 0);
hg.add(topS, botS, fall); hg.position.copy(SAND); root.add(hg);

/* ── 陶器のマグ。内側の藍色の線が「八分目」 ── */
export const MUG = { x: -24, z: 24, line: 0.8, h: 46 };
const glaze = new THREE.MeshStandardMaterial({ color: 0xe9dec6, roughness: 0.45, side: THREE.DoubleSide });
const navy = std(0x2f4664, { roughness: 0.4 });
const mug = group(
  lathe([[0, 0], [20, 0], [23, 2], [24.5, 8], [24.5, 50], [23.6, 52], [22, 50], [22, 7], [19, 4], [0, 4]], glaze),
  lathe([[24.7, 10], [24.9, 11], [24.9, 20], [24.7, 21]], navy), ring(23.4, 0.9, navy, 51.4), ring(21.9, 0.9, std(0x3b6ea8), 4 + MUG.h * MUG.line));
const mh = mesh(new THREE.TorusGeometry(13, 3.4, 14, 32, Math.PI * 1.15), glaze, -24, 27);
mh.rotation.z = Math.PI * 0.43; mug.add(mh);
const coffee = mesh(new THREE.CylinderGeometry(21.6, 21.6, 1, 48), std(0x2c1408, { roughness: 0.25 })); coffee.castShadow = false;
const crema = ring(20.4, 1, std(0xa8713f, { roughness: 0.6 }), 0);
mug.add(coffee, crema); mug.position.set(MUG.x, 0, MUG.z); root.add(mug);

/* ── 客 ── */
const guest = new THREE.Mesh(new THREE.PlaneGeometry(96, 128), new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.5, toneMapped: false }));
guest.position.set(MUG.x, 52, -95); guest.visible = false; root.add(guest);
export function setGuest(canvas) {
  const t = new THREE.CanvasTexture(canvas); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace;
  guest.material.map?.dispose(); guest.material.map = t; guest.material.needsUpdate = true;
}

/* ── カメラ ── */
const VIEWS = {
  bean: [[-118, 18, -4], 470, 42], mill: [[-112, 46, 52], 340, 52], pour: [[42, 50, -14], 430, 44], steep: [[74, 52, 0], 300, 54],
  press: [[70, 78, 0], 410, 26], serve: [[22, 52, 14], 380, 42], end: [[-24, 34, 0], 520, 20],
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
export function tiltPose(theta, water) {
  const c = Math.cos(theta), s = Math.sin(theta), k = THREE.MathUtils.smoothstep(theta, 0, 0.5);
  /* 口(-30,100)がマグの真上に来るように持ち上げる */
  const lipX = -30 * c - 100 * s, lipY = -30 * s + 100 * c;
  const x = THREE.MathUtils.lerp(PRESS.x, MUG.x + 6 - lipX, k), y = THREE.MathUtils.lerp(0, 70 - lipY, k), z = THREE.MathUtils.lerp(PRESS.z, MUG.z, k);
  const surf = y + water * c, lip = y + lipY;
  return { x, y, z, surf: Math.min(surf, lip + 3), lip, over: surf - lip, lipX: x + lipX };
}

const COL = ['#7a3f18', '#4a200c', '#241006'];
/* G はゲームの状態。これを写して描く */
export function render(G, dt, t) {
  const ss = G.step;
  stage.begin(0);
  JARS.forEach((j, i) => { j.position.y += ((ss === 'bean' && G.hover === i ? 8 : 0) - j.position.y) * 0.25; });
  /* 豆 */
  beanMat.color.set(kit.ROAST[G.bean ?? 1]);
  const left = Math.ceil(N * (1 - G.ground));
  for (let i = 0; i < N; i++) {
    const s = seats[i], from = JARS[G.bean ?? 1].position, p = G.bean === null ? 0 : Math.max(0, Math.min(1, G.beanT * 1.6 - (i / N) * 0.9));
    const e = p * p * (3 - 2 * p), drop = G.ground * 12;
    o3.position.set(from.x + (MILL.x + s.x - from.x) * e, 62 + (Math.max(49, s.y - drop) - 62) * e + Math.sin(p * Math.PI) * 46, from.z + (MILL.z + s.z - from.z) * e);
    o3.rotation.set(s.rx + p * 5 + G.crank * 0.15, s.ry + p * 4, 0); o3.scale.setScalar(p <= 0 || i >= left ? 0 : 4); o3.updateMatrix(); mbeans.setMatrixAt(i, o3.matrix);
  }
  mbeans.instanceMatrix.needsUpdate = true;
  /* ミル */
  arm.rotation.y = -G.angle; nut.rotation.y = -0.7 + G.grind * 0.7;
  drawer.position.z += ((G.ground >= 1 ? 26 : 0) - drawer.position.z) * 0.15;
  pile.material.color.set(COL[G.bean ?? 1]); pile.visible = G.ground > 0.1; pile.scale.set(1, 0.5 + G.ground * 3.4, 1);
  /* 湯沸かし */
  const k = kettle;
  if (G.pouring) { k.position.lerp(v3.set(G.px + 31, 112, G.pz), 0.4); k.rotation.z += (0.28 - k.rotation.z) * 0.3; }
  else if (ss === 'pour' && G.px !== null) { k.position.lerp(v3.set(G.px + 42, 122, G.pz), 0.25); k.rotation.z += (0 - k.rotation.z) * 0.3; }
  else { k.position.lerp(KREST, 0.15); k.rotation.z *= 0.7; }
  trivet.children[1].material.emissiveIntensity = ss === 'bean' || ss === 'mill' ? 1.6 : 0.1;
  stream.visible = false;
  const surfaceY = 6 + G.water * (PRESS.line - 6);
  if (G.pouring) { stream.visible = true; const top = 136; stream.position.set(G.px, (top + surfaceY) / 2, G.pz); stream.scale.set(1.5 + Math.sin(t * 40) * 0.15, top - surfaceY, 1.5); stream.material.color.set(0xd8f0f6); stream.material.emissive.set(0x6a8890); }
  /* プレス */
  const vol_ = G.pot === null ? surfaceY : G.pot, pose = tiltPose(G.tilt, vol_);
  press.position.set(pose.x, pose.y, pose.z); press.rotation.z = G.tilt;
  plane.constant = pose.surf - 52;
  const c = COL[G.bean ?? 1], strong = Math.min(1, 0.25 + G.steep * 1.1 + (ss === 'press' || ss === 'serve' ? 0.2 : 0));
  inMat.color.set('#a8703c').lerp(new THREE.Color(c), strong); capMat.color.copy(inMat.color).multiplyScalar(1.5);
  vol.visible = G.water > 0.02;
  const late = ss === 'press' || ss === 'serve' || ss === 'end';
  for (const q of CLUMPS) {
    q.m.visible = ss !== 'end' && !late && q.sunk < 1 && G.ground >= 1 && (G.beanT >= 1);
    q.m.position.set(q.x, surfaceY + 1.5 - q.sunk * 22 + (G.water > 0.1 ? Math.sin(t * 2 + q.x) * 0.4 : 0), q.z);
    q.m.material.color.set('#a87748').lerp(new THREE.Color('#4a2712'), q.wet);
    const puff = 1 + (ss === 'steep' ? 0.25 * Math.min(1, G.steep * 3) : 0); q.m.scale.set(puff, 0.55 * puff, puff);
  }
  foam.visible = (ss === 'steep' || (ss === 'press' && G.plunge < 0.02)) && G.water > 0.3; foam.position.y = surfaceY - 0.3;
  lid.visible = rod.visible = late; lid.position.y = rod.visible ? (1 - G.lid) * 40 : 0;
  rod.position.y = surfaceY + 2 - G.plunge * (surfaceY - 12) + (1 - G.lid) * 40;
  /* 匙 */
  spoon.visible = ss === 'steep' && G.sx !== null;
  if (spoon.visible) { spoon.position.set(G.sx, surfaceY - 3, G.sz); spoon.rotation.set(0.5, 0, 0.3); spoon.scale.setScalar(1.35); }
  /* 砂時計 */
  topS.set(0.95 * (1 - G.steep)); botS.set(0.06 + 0.84 * G.steep); fall.visible = ss === 'steep' || (ss === 'press' && G.steep < 1);
  hg.visible = ss !== 'end';
  /* マグ */
  const f = Math.min(1.02, G.mug); coffee.visible = crema.visible = f > 0.01;
  coffee.position.y = 4 + f * MUG.h; crema.position.y = coffee.position.y + 0.6;
  coffee.material.color.set(c).multiplyScalar(0.9);
  if (ss === 'serve' && G.flow > 0.02) {
    stream.visible = true; const top = pose.lip, bot = coffee.position.y; stream.position.set(Math.min(MUG.x + 14, pose.lipX - 1), (top + bot) / 2, MUG.z); stream.scale.set(0.8 + G.flow * 2.6, Math.max(2, top - bot), 0.8 + G.flow * 2.6);
    stream.material.color.set(c); stream.material.emissive.set(0x1a0a02);
  }
  for (const o of [...JARS, mill, press]) o.visible = ss !== 'end'; kettle.visible = trivet.visible = ss !== 'end'; cloth.visible = ss !== 'end';
  guest.visible = ss === 'end';
  warm.intensity = 0;
  stage.end();
}
