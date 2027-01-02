/* 淹れる手元を描く。形は立体で作り、仕上げで平らな絵(輪郭線+少ない色の段)にする。座標はゲーム側と同じ 192×200(左上が原点)。
   毎フレーム begin() → use(種類, 名前, 値) → end() の順に呼ぶ。呼ばれなかった物は隠す。 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.BasicShadowMap;

const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.22;

/* 見下ろしつつ、z=0 の面は画面の座標とぴったり重なるレンズシフト */
const D = 451, H = 82, near = 50;
const camera = new THREE.PerspectiveCamera();
camera.position.set(0, H, D);
const k = near / D;
camera.projectionMatrix.makePerspective(-96 * k, 96 * k, (100 - H) * k, (-100 - H) * k, near, 2000);
camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

const key = new THREE.DirectionalLight(0xffd7a0, 1.5);
key.position.set(-90, 160, 130);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
Object.assign(key.shadow.camera, { left: -130, right: 130, top: 130, bottom: -130, far: 500 });
key.shadow.radius = 5;
key.shadow.bias = -0.001;
const rim = new THREE.DirectionalLight(0x8fb0ff, 0.5);
rim.position.set(120, 60, -40);
const warm = new THREE.PointLight(0xff8a30, 0, 180, 1.6);
scene.add(key, rim, warm, new THREE.HemisphereLight(0xffe6c4, 0x4a2c20, 1.5));

const W = (x, y, z = 0) => new THREE.Vector3(x - 96, 100 - y, z);
const TABLE = 152;
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function tex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
function grain(g, w, h, base, dark, light, n) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    const y = rnd() * h, amp = rnd() * 6, f = 0.004 + rnd() * 0.01, p = rnd() * 6;
    g.strokeStyle = rnd() < 0.6 ? dark : light; g.globalAlpha = 0.08 + rnd() * 0.3; g.lineWidth = 0.5 + rnd() * 2.5;
    g.beginPath();
    for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * f + p) * amp);
    g.stroke();
  }
  g.globalAlpha = 1;
}
const woodTex = tex(1024, 512, (g, w, h) => {
  grain(g, w, h, '#5a2f18', '#1d0b04', '#a5643a', 900);
  for (let y = 0; y < h; y += 128) { g.fillStyle = '#160803aa'; g.fillRect(0, y, w, 2); }
});

/* ── 奥の壁:腰板と、夕暮れの港が見えるアーチ窓(ぼけた灯り) ── */
const wallCanvas = document.createElement('canvas'); wallCanvas.width = 1024; wallCanvas.height = 1024;
const wallTex = new THREE.CanvasTexture(wallCanvas); wallTex.colorSpace = THREE.SRGBColorSpace;
let wallNight = -1;
function paintWall(night) {
  const n = Math.round(night * 24) / 24;
  if (n === wallNight) return;
  wallNight = n; seed = 11;
  const g = wallCanvas.getContext('2d');
  grain(g, 1024, 1024, '#3a1f14', '#120603', '#6e3f26', 500);
  for (let x = 0; x < 1024; x += 128) { g.fillStyle = '#0d0402aa'; g.fillRect(x, 0, 5, 1024); g.fillStyle = '#ffffff10'; g.fillRect(x + 6, 0, 3, 1024); }
  const col = (a, b) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), n < 0.5 ? n * 2 : n * 2 - 1).getHexString();
  const sky = n < 0.5 ? [col('#3d4a78', '#0a0f2a'), col('#f0965a', '#27325a')] : [col('#0a0f2a', '#6f86b8'), col('#27325a', '#ffc08a')];
  const win = () => { g.beginPath(); g.moveTo(70, 640); g.lineTo(70, 270); g.arc(250, 270, 180, Math.PI, 0); g.lineTo(430, 640); g.closePath(); };
  g.save(); win(); g.clip();
  const gr = g.createLinearGradient(0, 100, 0, 640); gr.addColorStop(0, sky[0]); gr.addColorStop(1, sky[1]);
  g.fillStyle = gr; g.fillRect(0, 0, 512, 700);
  const dot = (x, y, r, c) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(0.55, c.slice(0, 7) + '99'); q.addColorStop(1, c.slice(0, 7) + '00'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  if (n > 0.15 && n < 0.85) dot(130 + n * 240, 220, 46, '#fff3cc');
  g.fillStyle = '#1a1024cc';
  for (let x = 60; x < 440; x += 34) { const h = 60 + rnd() * 150; g.fillRect(x, 640 - h, 30, h); }
  for (let i = 0; i < 70; i++) dot(70 + rnd() * 360, 490 + rnd() * 150, 5 + rnd() * 13, rnd() < 0.7 ? '#ffc66a' : '#ff8d5c');
  g.restore();
  g.lineWidth = 16; g.strokeStyle = '#1c0d07'; win(); g.stroke();
  g.lineWidth = 6; g.strokeStyle = '#a77a34'; win(); g.stroke();
  g.fillStyle = '#1c0d07'; g.fillRect(244, 90, 12, 550); g.fillRect(70, 336, 360, 10);
  g.fillRect(52, 636, 398, 26);
  /* 右の棚と缶と瓶 */
  for (const y of [300, 500]) {
    g.fillStyle = '#00000066'; g.fillRect(560, y + 20, 430, 26);
    g.fillStyle = '#6a3a20'; g.fillRect(550, y, 440, 22); g.fillStyle = '#b98b43'; g.fillRect(550, y, 440, 4);
    for (let x = 570; x < 950; x += 62 + rnd() * 30) {
      const h = 70 + rnd() * 80, w = 40 + rnd() * 20, c = ['#5c2f2a', '#2f4a44', '#8a6a3a', '#33375a', '#c9b48c'][Math.floor(rnd() * 5)];
      g.fillStyle = c; g.beginPath(); g.roundRect(x, y - h, w, h, 10); g.fill();
      const s = g.createLinearGradient(x, 0, x + w, 0); s.addColorStop(0, '#0008'); s.addColorStop(0.3, '#fff3'); s.addColorStop(1, '#000a'); g.fillStyle = s; g.fill();
      g.fillStyle = '#e8d9b4aa'; g.fillRect(x + 8, y - h * 0.6, w - 16, h * 0.25);
    }
  }
  const v = g.createRadialGradient(512, 420, 150, 512, 512, 720); v.addColorStop(0, '#0000'); v.addColorStop(1, '#000c');
  g.fillStyle = v; g.fillRect(0, 0, 1024, 1024);
  wallTex.needsUpdate = true;
}
/* 少しぼかして奥行きを出すため、半分の解像度に落として貼る */
const soft = document.createElement('canvas'); soft.width = soft.height = 384;
const softTex = new THREE.CanvasTexture(soft); softTex.colorSpace = THREE.SRGBColorSpace;
const wall = new THREE.Mesh(new THREE.PlaneGeometry(262, 262), new THREE.MeshBasicMaterial({ map: softTex, toneMapped: false, color: 0xe6e6e6 }));
wall.position.set(0, 24, -115);
scene.add(wall);
function backdrop(night) {
  const before = wallNight;
  paintWall(night);
  if (before !== wallNight) { soft.getContext('2d').drawImage(wallCanvas, 0, 0, 384, 384); softTex.needsUpdate = true; }
}

const table = new THREE.Mesh(new THREE.PlaneGeometry(420, 260), new THREE.MeshPhysicalMaterial({ map: woodTex, color: 0x9a7a6a, roughness: 0.85, envMapIntensity: 0.2 }));
table.rotation.x = -Math.PI / 2;
table.position.set(0, 100 - TABLE - 0.2, 15);
table.receiveShadow = true;
scene.add(table);

/* ── 素材 ── */
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, ...o });
const china = new THREE.MeshPhysicalMaterial({ color: 0xf3ecdc, roughness: 0.5, side: THREE.DoubleSide });
const gold = std(0xd9a94e, { metalness: 1, roughness: 0.25 });
const brass = std(0xb98a3e, { metalness: 1, roughness: 0.34 });
const steel = std(0xd5dbe0, { metalness: 1, roughness: 0.2 });
const darkWood = new THREE.MeshPhysicalMaterial({ map: woodTex, color: 0xbb9988, roughness: 0.4, clearcoat: 0.8 });
const knobWood = new THREE.MeshPhysicalMaterial({ color: 0x2a1409, roughness: 0.3, clearcoat: 1 });
/* ガラスは縁の反射と縦の映り込みだけを足し合わせる(中身がはっきり見えて軽い) */
const glassMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 p = modelViewMatrix*vec4(position,1.); n = normalize(normalMatrix*normal); v = -p.xyz; gl_Position = projectionMatrix*p; }',
  fragmentShader: `varying vec3 n; varying vec3 v; void main(){
    vec3 N = normalize(n); if(!gl_FrontFacing) N = -N;
    float f = pow(1.-abs(dot(N,normalize(v))), 2.2);
    float s = smoothstep(.05,0.,abs(N.x+.62))*.5 + smoothstep(.025,0.,abs(N.x+.45))*.25 + smoothstep(.08,0.,abs(N.x-.74))*.2;
    float a = .025 + f*.6 + s*(gl_FrontFacing?1.:.25);
    gl_FragColor = vec4(vec3(.82,.91,.94)*a, 1.); }`,
});
const liquidMat = (c = 0x3a1c0c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.08, clearcoat: 1, side: THREE.DoubleSide });

const mesh = (geo, mat, x = 0, y = 0, z = 0, cast = true) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = cast && mat !== glassMat; m.receiveShadow = mat !== glassMat;
  if (mat === glassMat) m.renderOrder = 3;
  return m;
};
const group = (...c) => { const g = new THREE.Group(); if (c.length) g.add(...c); return g; };
const V2 = (a) => a.map(([r, y]) => new THREE.Vector2(r, y));
const lathe = (pts, mat, seg = 64) => mesh(new THREE.LatheGeometry(V2(pts), seg), mat);
const cyl = (r1, r2, h, mat, x, y, z, seg = 32) => mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat, x, y, z);
const ring = (r, t, mat, y) => { const m = mesh(new THREE.TorusGeometry(r, t, 12, 64), mat, 0, y); m.rotation.x = Math.PI / 2; return m; };

/* 器の内側の形(半径の並び)に沿って、下から level(0〜1)まで液体を満たす */
function liquid(profile, mat = liquidMat()) {
  const m = mesh(new THREE.BufferGeometry(), mat);
  m.castShadow = false;
  let last = '';
  m.set = (level, color, from = 0) => {
    if (color) mat.color.set(color);
    const y0 = profile[0][1], y1 = profile[profile.length - 1][1];
    const lo = y0 + (y1 - y0) * from, hi = y0 + (y1 - y0) * Math.min(1, Math.max(0, level));
    m.visible = hi - lo > 0.4;
    const k = lo.toFixed(1) + hi.toFixed(1);
    if (!m.visible || k === last) return;
    last = k;
    const r = (y) => { for (let i = 1; i < profile.length; i++) { const [r0, a] = profile[i - 1], [r1, b] = profile[i]; if (y <= b) return r0 + (r1 - r0) * ((y - a) / (b - a || 1)); } return profile[profile.length - 1][0]; };
    const pts = [[0, lo]];
    for (let i = 0; i <= 14; i++) { const y = lo + ((hi - lo) * i) / 14; pts.push([r(y), y]); }
    pts.push([r(hi) * 0.96, hi + 0.15], [0, hi]);
    m.geometry.dispose(); m.geometry = new THREE.LatheGeometry(V2(pts), 48);
  };
  return m;
}
const dotTex = tex(64, 64, (g) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(0.5, '#fff8'); q.addColorStop(1, '#fff0'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
const glow = (color) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color, blending: THREE.AdditiveBlending, depthWrite: false })); s.renderOrder = 4; return s; };
function flames() {
  const a = glow(0xff7a1a), b = glow(0xffd880), c = glow(0x3a6bff), g = group(a, b, c);
  g.set = (t, blue, s = 1) => {
    const f = Math.sin(t * 23) * 0.8 + Math.sin(t * 37) * 0.5;
    a.material.color.set(blue ? 0x2f55ff : 0xff7a1a); b.material.color.set(blue ? 0x9fc0ff : 0xffd880);
    a.scale.set(10 * s, (20 + f * 2) * s, 1); a.position.y = 8 * s;
    b.scale.set(5 * s, (11 + f) * s, 1); b.position.y = 5 * s;
    c.scale.set(9 * s, 6 * s, 1); c.position.y = 1;
  };
  return g;
}

/* ── コーヒー豆:中央の溝を彫った楕円体 ── */
const beanGeo = new THREE.SphereGeometry(1, 20, 14);
{
  const p = beanGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const crease = z > 0 ? Math.exp(-((x - Math.sin(y * 3) * 0.12) ** 2) / 0.012) * 0.28 : 0;
    p.setXYZ(i, x * 0.74, y, z * (z > 0 ? 0.42 : 0.55) - crease * z);
  }
  beanGeo.computeVertexNormals();
}
function beans(n, place, color) {
  const mat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.38, clearcoat: 0.35 });
  const m = new THREE.InstancedMesh(beanGeo, mat, n), o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const [x, y, z, s] = place(i);
    o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); o.updateMatrix();
    m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setScalar(0.75 + rnd() * 0.5));
  }
  m.castShadow = m.receiveShadow = true;
  return m;
}
function grounds(n, r, color) {
  const mat = std(color, { roughness: 0.95 });
  const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), mat, n), o = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    const a = rnd() * 6.283, d = Math.sqrt(rnd()) * r;
    o.position.set(Math.cos(a) * d, rnd() * 1.5, Math.sin(a) * d); o.rotation.set(rnd() * 6, rnd() * 6, 0); o.scale.setScalar(0.5 + rnd()); o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
  }
  m.receiveShadow = true;
  return m;
}

/* ── 道具 ── */
const ROAST = ['#a8642a', '#6a3012', '#2b1206'];
const MAKE = {
  jar(i) {
    const prof = [[0, 0], [20, 0], [22, 3], [22, 48], [17, 55], [17, 60]];
    seed = 20 + i;
    const b = beans(150, () => { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * 17.5; return [Math.cos(a) * d, 4 + rnd() * 38, Math.sin(a) * d, 5]; }, ROAST[i]);
    return group(b, lathe(prof, glassMat), cyl(18.5, 18.5, 7, darkWood, 0, 63, 0), ring(18, 1, brass, 60));
  },
  cup() {
    const saucer = lathe([[0, 1], [19, 1], [31, 5.5], [33, 6], [31, 3.6], [20, -0.5], [0, -0.5]], china);
    const body = lathe([[0, 3], [11, 3], [13, 5], [16, 9], [19.5, 20], [21, 33], [20.4, 34], [19.6, 33], [18, 21], [14, 10], [0, 8]], china);
    const handle = mesh(new THREE.TorusGeometry(8.5, 2.2, 14, 32, Math.PI * 1.35), china, 21, 20);
    handle.rotation.z = -Math.PI * 0.68;
    const liq = liquid([[12, 8.5], [14.5, 11], [18.1, 22], [19.4, 32]]);
    const crema = ring(1, 0.04, std(0xb77a42, { roughness: 0.3 }), 0);
    const cream = group();
    seed = 5;
    const white = new THREE.MeshPhysicalMaterial({ color: 0xfff7e6, roughness: 0.45, sheen: 1, sheenColor: 0xffffff });
    const curve = new THREE.CatmullRomCurve3(Array.from({ length: 90 }, (_, i) => { const a = i * 0.34, r = 15 * (1 - i / 92); return new THREE.Vector3(Math.cos(a) * r, 31 + i * 0.16, Math.sin(a) * r); }));
    const swirl = mesh(new THREE.TubeGeometry(curve, 360, 3.6, 10), white);
    cream.add(swirl, mesh(new THREE.SphereGeometry(3.6, 16, 12), white, 0, 46.5));
    const g = group(saucer, body, handle, ring(20.7, 0.5, gold, 33.6), ring(32.3, 0.5, gold, 5.9), ring(20.3, 0.55, std(0x5a1e4a, { roughness: 0.2 }), 28), liq, crema, cream);
    g.set = ({ fill = 0, col, top, whip = 0 }) => {
      const level = Math.min(1, fill);
      liq.set(level, col);
      const y = 8.5 + 23.5 * level;
      liq.visible = fill > 0.05;
      const r = level < 0.1 ? 14 : 14.5 + (y - 11) * 0.22;
      crema.visible = fill > 0.05; crema.position.y = y + 0.2; crema.scale.set(r * 0.93, r * 0.93, 12);
      crema.material.color.set(top || '#a8713f');
      cream.visible = whip > 0.02;
      swirl.geometry.setDrawRange(0, Math.floor(swirl.geometry.index.count * Math.min(1, whip)));
      cream.children[1].visible = whip >= 1;
    };
    return g;
  },
  mill() {
    const box = group(
      mesh(new THREE.BoxGeometry(58, 40, 46), darkWood, 0, 24),
      mesh(new THREE.BoxGeometry(66, 6, 54), darkWood, 0, 3), mesh(new THREE.BoxGeometry(64, 5, 52), darkWood, 0, 46),
      mesh(new THREE.BoxGeometry(30, 18, 2), knobWood, 0, 19, 23.6), mesh(new THREE.SphereGeometry(3, 20, 12), brass, 0, 20, 26.5),
      lathe([[0, 48], [22, 48], [24, 51], [17, 58], [7, 63], [0, 64]], brass), cyl(2.4, 2.4, 14, steel, 0, 69, 0));
    const arm = group(mesh(new THREE.BoxGeometry(36, 3, 5), steel, 18, 76), cyl(1.6, 1.6, 9, steel, 34, 81, 0),
      lathe([[0, 84], [4, 85], [5.5, 90], [4, 96], [0, 97]], knobWood, 24), cyl(4, 4, 4, brass, 0, 77, 0));
    arm.children[2].position.x = 34;
    seed = 3;
    const heap = beans(22, () => [rnd() * 24 - 12, 60 + rnd() * 2, rnd() * 24 - 12, 3], '#5a2a10');
    const pile = grounds(220, 13, '#7a451f'); pile.position.set(40, 0, 22);
    const g = group(box, arm, heap, pile);
    g.set = ({ turn = 0, fine = 0, col }) => {
      arm.rotation.y = -turn * Math.PI * 2;
      heap.material.color.set(col); pile.material.color.set(col);
      pile.visible = turn > 0.2;
      const s = 1.5 - fine * 0.9; pile.scale.set(1, s, 1);
    };
    return g;
  },
  /* 正面の車輪を回すミル。車輪は画面と平行なので、指の円とそのまま重なる */
  wheelmill() {
    const iron = std(0x2b2422, { metalness: 0.7, roughness: 0.45 });
    const body = group(mesh(new THREE.BoxGeometry(56, 46, 30), darkWood, 0, 26, -26), mesh(new THREE.BoxGeometry(66, 6, 40), darkWood, 0, 3, -26),
      mesh(new THREE.BoxGeometry(32, 14, 2), knobWood, 0, 15, -10), mesh(new THREE.SphereGeometry(2.6, 16, 10), brass, 0, 15, -8),
      lathe([[0, 49], [16, 49], [18, 53], [14, 58], [24, 78], [26, 80]], brass));
    body.children[4].position.z = -26;
    seed = 3;
    const heap = beans(26, () => [rnd() * 32 - 16, 76 + rnd() * 5, -26 + rnd() * 24 - 12, 4], '#5a2a10');
    const wheel = group(mesh(new THREE.TorusGeometry(32, 2.8, 12, 64), iron), cyl(6, 6, 8, brass, 0, 0, 0),
      mesh(new THREE.BoxGeometry(64, 3.4, 3), iron), mesh(new THREE.BoxGeometry(3.4, 64, 3), iron),
      mesh(new THREE.SphereGeometry(7, 24, 16), std(0xb5552a, { roughness: 0.4 }), 32, 0, 6));
    wheel.children[1].rotation.x = Math.PI / 2;
    wheel.position.y = 60;
    const pile = grounds(220, 14, '#7a451f'); pile.position.set(50, 0, 6);
    const g = group(body, heap, wheel, pile);
    g.set = ({ angle = 0, fine = 0, col }) => {
      wheel.rotation.z = -angle;
      heap.material.color.set(col); pile.material.color.set(col);
      heap.scale.y = 1; heap.visible = fine < 0.98;
      pile.visible = fine > 0.02; pile.scale.set(0.5 + fine * 0.5, (1.8 - fine) * (0.4 + fine), 0.5 + fine * 0.5);
    };
    return g;
  },
  spoon() {
    const bowl = mesh(new THREE.SphereGeometry(6, 20, 14), steel); bowl.scale.set(1, 1.3, 0.45);
    const stem = cyl(1.4, 1.4, 54, steel, 0, 32, 0);
    const g = group(bowl, stem, mesh(new THREE.SphereGeometry(3.4, 16, 10), knobWood, 0, 60));
    g.set = ({ tilt = 0 }) => { g.rotation.z = tilt; };
    return g;
  },
  /* 横から中の量が見える耐熱ガラスのマグ。目標の線も同じ遠近で描く */
  mug() {
    const wall = lathe([[0, 0], [24, 0], [27, 4], [27, 60], [28, 61]], glassMat);
    const base = ring(25, 0.8, glassMat, 3);
    const handle = mesh(new THREE.TorusGeometry(16, 3.6, 14, 32, Math.PI), glassMat, 27, 31);
    handle.rotation.z = -Math.PI / 2;
    const liq = liquid([[23, 4], [25, 8], [25.5, 59]]);
    const line = ring(27.6, 1.1, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 0.03, 0.01), depthWrite: false }), 4 + 55 * 0.8);
    const g = group(wall, base, handle, liq, line, ring(27.6, 0.9, glassMat, 60));
    g.set = ({ fill = 0, col, target }) => { liq.set(Math.min(1, fill), col); line.visible = !!target; };
    return g;
  },
  siphon() {
    const Y = (y) => TABLE - y;
    const stand = group(cyl(3, 3, 112, brass, 53, Y(96), -6), cyl(18, 20, 4, darkWood, 53, Y(150), -6),
      mesh(new THREE.BoxGeometry(34, 3.5, 5), brass, 37, Y(80), -4), ring(6, 1.4, brass, Y(80)));
    const belly = new THREE.SplineCurve(V2([[0, Y(137)], [9, Y(136.5)], [17, Y(133)], [23.5, Y(124)], [26, Y(113)], [22.5, Y(101)], [13, Y(94)], [5.5, Y(91)]])).getPoints(40).map((v) => [Math.max(0, v.x), v.y]);
    const flask = lathe([...belly, [5.5, Y(80)]], glassMat);
    const inner = [[0.5, Y(136.4)], [12, Y(134)], [21.5, Y(126)], [25, Y(114)], [21, Y(102)], [12, Y(96)], [5, Y(92)]];
    const water = liquid(inner, liquidMat(0x9fd0dc));
    const upper = group();
    const up = liquid([[5, Y(78)], [22, Y(76)], [22.5, Y(34)]]);
    const puck = cyl(21, 21, 4, std(0x4a230e, { roughness: 1 }), 0, Y(75), 0, 48);
    const dome = mesh(new THREE.SphereGeometry(20, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), std(0x4a230e, { roughness: 1 }), 0, Y(77));
    const froth = group(); seed = 9;
    for (let i = 0; i < 46; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * 20; froth.add(mesh(new THREE.SphereGeometry(1 + rnd() * 2.2, 10, 8), std(0xd9a86a, { roughness: 0.4 }), Math.cos(a) * d, rnd() * 2, Math.sin(a) * d)); }
    upper.add(lathe([[4, Y(98)], [4, Y(79)], [23, Y(77)], [24, Y(72)], [24, Y(30)], [26, Y(28)]], glassMat), ring(25.5, 1, glassMat, Y(28)), ring(24.4, 1.1, steel, Y(78)), up, puck, dome, froth);
    const lamp = group(lathe([[0, 0], [11, 0], [13, 4], [11, 9], [6, 12], [0, 12]], glassMat), cyl(4, 4, 3, brass, 0, 13, 0));
    const fuel = liquid([[10, 1], [11.5, 4], [9, 8]], liquidMat(0x7a3fa0)); lamp.add(fuel); fuel.set(0.8);
    const fire = flames(); fire.position.set(0, 16, 0);
    const bubbles = group(); for (let i = 0; i < 26; i++) bubbles.add(mesh(new THREE.SphereGeometry(1, 10, 8), glassMat));
    const g = group(stand, flask, water, upper, lamp, fire, bubbles);
    g.set = ({ water: w = 0, raise = 0, col, seated = true, fire: on = false, heat = 0, swirl = 0, drawdown = null, cloudy = false, t }) => {
      water.set(w * (1 - raise) * 0.62, raise > 0 || drawdown !== null ? col : 0x9fd0dc);
      upper.position.y = seated ? 0 : 19;
      up.set(raise * 0.66, col); up.rotation.y = swirl * 6.283;
      puck.visible = raise <= 0.02 && drawdown === null;
      froth.visible = raise > 0.5; froth.position.y = Y(76) + raise * 0.66 * 42; froth.rotation.y = swirl * 6.283;
      dome.visible = drawdown !== null && drawdown > 1; dome.scale.set(1, cloudy ? 0.1 : 0.45, 1);
      fire.visible = on; fire.set(t, false);
      warm.position.copy(W(96, 135, 25)); warm.intensity = on ? 900 : 0;
      bubbles.children.forEach((b, i) => {
        b.visible = heat > 0.35 && i < heat * 20 && w * (1 - raise) > 0.05;
        const p = (t * (0.6 + (i % 5) * 0.2) + i * 0.37) % 1;
        b.position.set(Math.sin(i * 2.4) * 16, Y(134) + p * 24 * w, Math.cos(i * 1.7) * 16); b.scale.setScalar(0.6 + (i % 4) * 0.5 * Math.min(1, heat));
      });
    };
    return g;
  },
  paper() {
    const tilt = group();
    const cone = lathe([[13, -30], [52, 2], [55, 3], [55, 5], [52, 5], [50, 3], [12, -28]], china);
    const paperM = std(0xd8c096, { roughness: 0.95, side: THREE.DoubleSide });
    const paper = lathe([[11, -27], [49, 3]], paperM);
    const bed = group();
    const surf = cyl(43, 30, 10, std(0x5a2c12, { roughness: 1 }), 0, -8, 0, 64);
    seed = 31; const grit = grounds(900, 42, '#6d3a1a'); grit.position.y = -3.5;
    bed.add(surf, grit);
    const wet = []; for (let i = 0; i < 70; i++) { const m = mesh(new THREE.SphereGeometry(7, 14, 8), std(0x4a1f0a, { roughness: 0.35 }), 0, -3.6); m.scale.y = 0.22; m.visible = false; wet.push(m); bed.add(m); }
    const bloom = mesh(new THREE.SphereGeometry(20, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), std(0x9a5f30, { roughness: 0.7 }), 0, -4);
    bed.add(bloom);
    tilt.add(cone, paper, bed, ring(53.5, 0.6, gold, 5));
    tilt.rotation.x = Math.PI / 2 - Math.acos(37 / 44);
    const g = group(tilt);
    g.set = ({ cells, bloom: b = 0, col }) => {
      surf.material.color.set(col); grit.material.color.set(col);
      let i = 0;
      cells?.forEach((c) => { const [x, y] = c.split(',').map(Number); if (i < wet.length) { const m = wet[i++]; m.visible = true; m.position.set(x * 10 - 96, -3.4 + (i % 3) * 0.1, (y * 10 - 86) * 1.15); } });
      for (; i < wet.length; i++) wet[i].visible = false;
      bloom.visible = b > 0.02; bloom.scale.set(0.5 + b * 0.5, Math.min(1, b) * 0.4, 0.5 + b * 0.5);
    };
    return g;
  },
  nel() {
    const cloth = std(0x9a7a58, { roughness: 1, side: THREE.DoubleSide, map: tex(256, 256, (g) => { g.fillStyle = '#d8c4a0'; g.fillRect(0, 0, 256, 256); seed = 2; for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() < 0.5 ? '#0002' : '#fff3'; g.fillRect(rnd() * 256, rnd() * 256, 1, 4); } for (let y = 150; y < 256; y++) { g.fillStyle = `rgba(90,45,15,${(y - 150) / 220})`; g.fillRect(0, 256 - y + 150, 256, 1); } }) });
    const bag = lathe([[0, -40], [10, -38], [20, -30], [28, -17], [33, -4], [34, 1]], cloth);
    const bed = cyl(29, 29, 2, std(0x4a230e, { roughness: 0.9 }), 0, -4, 0, 48);
    seed = 4; const grit = grounds(350, 28, '#5d2e13'); grit.position.y = -3.5;
    const hoop = ring(35, 1.6, steel, 1);
    const handle = mesh(new THREE.BoxGeometry(22, 2.5, 4), darkWood, -45, 1);
    const pole = cyl(2.6, 2.6, 116, brass, -58, -30, -4);
    const foot = cyl(15, 17, 4, darkWood, -58, -88, -4);
    const ripple = ring(1, 0.06, std(0xc99a66), -2.6);
    const g = group(bag, bed, grit, hoop, handle, pole, foot, ripple);
    g.set = ({ col, ring: r = 0 }) => { bed.material.color.set(col); grit.material.color.set(col); ripple.visible = r > 0; ripple.scale.set(3 + (1 - r) * 22, 3 + (1 - r) * 22, 10 * r + 1); };
    return g;
  },
  press() {
    const Y = (y) => TABLE - y;
    const liq = liquid([[27, Y(148)], [27, Y(56)]]);
    const crust = cyl(27, 27, 4, std(0x7a4a24, { roughness: 1 }), 0, 0, 0, 48);
    seed = 8; const lumps = grounds(260, 25, '#5d3014'); lumps.position.y = 2; crust.add(lumps);
    const glass = lathe([[0, Y(150)], [28, Y(150)], [30, Y(147)], [30, Y(52)], [31, Y(50)]], glassMat);
    const handle = mesh(new THREE.TorusGeometry(30, 3.4, 14, 40, Math.PI), knobWood, 29, Y(92));
    handle.rotation.z = -Math.PI / 2; handle.scale.set(1, 0.55, 1);
    const frame = group(ring(30.8, 2, steel, Y(52)), ring(30.8, 3, steel, Y(147)), ring(30.8, 1.4, steel, Y(100)));
    for (const a of [0.9, 2.25, 4.03, 5.4]) frame.add(mesh(new THREE.BoxGeometry(3, 96, 1.5), steel, Math.sin(a) * 31, Y(99), Math.cos(a) * 31));
    const plunger = group(cyl(1.6, 1.6, 98, steel, 0, 49, 0), cyl(28.5, 28.5, 2.5, steel, 0, 0, 0, 48), lathe([[0, 96], [5, 97], [8, 102], [5, 107], [0, 108]], knobWood, 32));
    const lid = lathe([[0, Y(40)], [18, Y(42)], [32, Y(47)], [32, Y(51)], [29, Y(51)]], steel);
    const g = group(liq, crust, glass, handle, frame, plunger, lid);
    g.set = ({ water = 0, col, crust: c = 0, push = null }) => {
      const level = water * 86;
      liq.set(level / 92, col);
      crust.visible = c > 0 && water > 0.05; crust.position.y = Y(148) + level - 1.5; crust.scale.y = Math.min(2.2, c / 7);
      plunger.visible = lid.visible = push !== null;
      if (push !== null) { plunger.position.y = Y(62 + push * 82); plunger.children[0].scale.y = 1; }
    };
    return g;
  },
  tower() {
    const Y = (y) => TABLE - y;
    const frame = group();
    for (const x of [-27, 27]) frame.add(mesh(new THREE.BoxGeometry(6, 138, 8), darkWood, x, 69, -14));
    for (const y of [Y(14), Y(60), Y(106)]) frame.add(mesh(new THREE.BoxGeometry(64, 4, 10), darkWood, 0, y, -14));
    frame.add(mesh(new THREE.BoxGeometry(72, 5, 40), darkWood, 0, 2, -6));
    const topG = lathe([[3, Y(52)], [12, Y(48)], [20, Y(38)], [20, Y(20)], [17, Y(16)]], glassMat);
    const topW = liquid([[3, Y(51)], [11, Y(47)], [19, Y(38)], [19, Y(18)]], liquidMat(0xa6d4de));
    const midG = lathe([[3, Y(104)], [15, Y(98)], [16, Y(64)], [17, Y(62)]], glassMat);
    const bed = cyl(15, 13, 22, std(0x4a230e, { roughness: 1 }), 0, Y(87), 0, 48);
    seed = 12; const grit = grounds(160, 14, '#6a3818'); grit.position.y = 11; bed.add(grit);
    const botG = lathe([[0, Y(148)], [18, Y(148)], [23, Y(140)], [22, Y(122)], [11, Y(114)], [11, Y(110)]], glassMat);
    const botL = liquid([[17, Y(147)], [22, Y(140)], [21, Y(123)], [11, Y(115)]]);
    const cock = group(cyl(3, 3, 12, brass, 0, Y(56), 0), mesh(new THREE.BoxGeometry(16, 3, 3), brass, 0, Y(56), 3));
    const coil = []; for (let i = 0; i < 90; i++) coil.push(new THREE.Vector3(Math.cos(i * 0.5) * 4, Y(104) - i * 0.07, Math.sin(i * 0.5) * 4));
    const g = group(frame, topG, topW, cock, midG, bed, mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil), 240, 0.8, 8), glassMat), botG, botL);
    g.set = ({ water = 0, fill = 0, col }) => { topW.set(water * 0.9); bed.material.color.set(col); botL.set(fill, col); };
    return g;
  },
  stream() {
    const mat = new THREE.MeshPhysicalMaterial({ color: 0xcfeef5, roughness: 0.05, transparent: true, opacity: 0.75, clearcoat: 1 });
    const m = cyl(1, 0.75, 1, mat, 0, 0, 0, 16);
    m.castShadow = false;
    m.set = ({ len, w = 1.4, col = '#cfeef5', t }) => { m.scale.set(w * (1 + Math.sin(t * 40) * 0.08), len, w); m.position.y -= len / 2; mat.color.set(col); };
    return m;
  },
  kettle() {
    const body = lathe([[0, 0], [17, 0], [20, 5], [18, 20], [11, 28], [4, 30], [0, 30]], steel);
    const spout = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-15, 8, 0], [-27, 16, 0], [-29, 28, 0], [-37, 31, 0]].map((p) => new THREE.Vector3(...p))), 32, 2, 12), steel);
    const handle = mesh(new THREE.TorusGeometry(15, 2.4, 12, 32, Math.PI), knobWood, 0, 28);
    return group(body, spout, handle, mesh(new THREE.SphereGeometry(3.5, 20, 12), knobWood, 0, 32));
  },
  lamp() {
    const m = new THREE.MeshStandardMaterial({ color: 0x442a10, emissive: 0xffc861, roughness: 0.2 });
    const bulb = mesh(new THREE.SphereGeometry(6, 24, 16), m), h = glow(0xffb43c);
    h.scale.set(34, 34, 1);
    const g = group(bulb, h, cyl(2.5, 3.5, 6, brass, 0, 8, 0));
    g.set = ({ on }) => { m.emissiveIntensity = on ? 2.5 : 0.05; h.visible = on; };
    return g;
  },
  dial() {
    const face = std(0x9a7a4a, { metalness: 0.9, roughness: 0.3 });
    const d = cyl(10, 10, 4, face); d.rotation.x = Math.PI / 2;
    const hand = group(mesh(new THREE.BoxGeometry(9, 1.8, 1), knobWood, 4, 0, 3));
    const g = group(d, ring(0.1, 0.1, brass, 0), hand);
    g.set = ({ angle, ok }) => { hand.rotation.z = -angle; face.color.set(ok ? 0x6fa858 : 0x9a7a4a); };
    return g;
  },
  ice() {
    const m = new THREE.MeshPhysicalMaterial({ color: 0xd8f2fa, roughness: 0.08, transparent: true, opacity: 0.62, clearcoat: 1 });
    return mesh(new THREE.BoxGeometry(10, 10, 10, 2, 2, 2), m);
  },
  cinnamon() {
    const m = std(0x9a5424, { roughness: 0.8, side: THREE.DoubleSide });
    const a = mesh(new THREE.CylinderGeometry(3, 3, 40, 24, 1, true, 0, 5.4), m);
    const b = mesh(new THREE.CylinderGeometry(1.7, 1.7, 40, 20, 1, true, 2, 5), m);
    const g = group(a, b); g.rotation.z = Math.PI / 2 - 0.15; return group(g);
  },
  grain() { return mesh(new THREE.OctahedronGeometry(1.2), std(0xffffff, { roughness: 0.2 })); },
  sugar() {
    const bowl = mesh(new THREE.SphereGeometry(9, 32, 12, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), std(0xd5dbe0, { metalness: 1, roughness: 0.18, side: THREE.DoubleSide }), 0, 8);
    const handle = mesh(new THREE.BoxGeometry(44, 1.6, 4), steel, 27, 2.5);
    const cube = mesh(new THREE.BoxGeometry(10, 8, 10), std(0xfbf7ee, { roughness: 0.9 }), 0, 7);
    const fire = flames(); fire.position.y = 11;
    const g = group(bowl, handle, cube, fire);
    g.set = ({ lit, blue, brown, t }) => {
      fire.visible = lit; fire.set(t, blue, 1.5); cube.material.color.set(brown ? 0x8a5526 : 0xfbf7ee);
      warm.position.copy(W(96, 90, 30)); warm.intensity = lit ? 700 : 0;
      warm.color.set(blue ? 0x4a74ff : 0xff8a30);
    };
    return g;
  },
  pitcher() {
    const body = lathe([[0, 0], [20, 0], [22, 4], [23, 74], [26, 80]], glassMat);
    const milk = liquid([[19, 1.5], [21, 5], [22, 74]], new THREE.MeshPhysicalMaterial({ color: 0xf6efe0, roughness: 0.4 }));
    const foam = group(); seed = 15;
    for (let i = 0; i < 120; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * 19; foam.add(mesh(new THREE.SphereGeometry(1.2 + rnd() * 3, 12, 8), china, Math.cos(a) * d, rnd() * 3, Math.sin(a) * d)); }
    const disc = cyl(17, 17, 2, steel, 0, 0, 0, 40);
    const whisk = group(disc, cyl(1.2, 1.2, 80, steel, 0, 40, 0), mesh(new THREE.BoxGeometry(20, 5, 5), knobWood, 0, 80));
    const g = group(body, milk, foam, whisk, ring(25.6, 0.8, glassMat, 80));
    g.set = ({ level, y }) => { const h = 16 + Math.min(1, level) * 56; milk.set(h / 74); foam.position.y = h; foam.visible = level > 0.05; foam.scale.y = 0.4 + level; whisk.position.y = y; };
    return g;
  },
};

const pool = new Map(), used = new Set();
/* 仕上げ:低めの解像度で描き、明るさを段にして、奥行きの切れ目に輪郭線を引く */
const DOTS = { w: 288, h: 300 }, FINE = { w: 576, h: 600 };
let size = DOTS;
const target = new THREE.WebGLRenderTarget(size.w, size.h, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(size.w, size.h) });
const post = new THREE.ShaderMaterial({
  uniforms: { map: { value: target.texture }, depth: { value: target.depthTexture }, px: { value: new THREE.Vector2() } },
  vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy,0.,1.); }',
  fragmentShader: `uniform sampler2D map, depth; uniform vec2 px; varying vec2 u;
    float z(vec2 p){ float d = texture2D(depth,p).x*2.-1.; return 2.*50.*2000./(2050.-d*1950.); }
    void main(){
      gl_FragColor = texture2D(map,u);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      vec3 c = gl_FragColor.rgb;
      float l = max(dot(c,vec3(.299,.587,.114)),.001);
      float n = l*9., q = (floor(n) + smoothstep(.4,.6,fract(n)))/9.;
      c *= mix(1., max(q,.03)/l, .85);
      float d = z(u);
      float e = max(max(z(u+vec2(px.x,0.))-d, z(u-vec2(px.x,0.))-d), max(z(u+vec2(0.,px.y))-d, z(u-vec2(0.,px.y))-d));
      c = mix(c, vec3(.11,.06,.05), smoothstep(5.,9.,e)*.85);
      gl_FragColor = vec4(c,1.);
    }`,
});
const postScene = new THREE.Scene().add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));
postScene.children[0].frustumCulled = false; // 視点によって仕上げの板が省かれないように
function resize() {
  renderer.setSize(size.w, size.h, false);
  target.setSize(size.w, size.h);
  post.uniforms.px.value.set(1 / size.w, 1 / size.h);
  canvas.style.imageRendering = size === DOTS ? 'pixelated' : 'auto';
}
resize();

export const stage = {
  setDots(on) { size = on ? DOTS : FINE; resize(); },
  begin(night = 0) { used.clear(); warm.intensity = 0; warm.color.set(0xff8a30); backdrop(night); },
  /* x,y は画面の座標。物の足元、または中心を置く */
  use(kind, id, p = {}) {
    const name = kind + ':' + id;
    let o = pool.get(name);
    if (!o) { o = MAKE[kind](id); pool.set(name, o); scene.add(o); }
    o.visible = true; used.add(name);
    o.position.copy(W(p.x ?? 96, p.y ?? TABLE, p.z ?? 0));
    o.scale.setScalar(p.s ?? 1);
    if (kind === 'stream') o.scale.setScalar(1);
    o.set?.(p);
    return o;
  },
  end() {
    for (const [n, o] of pool) if (!used.has(n)) o.visible = false;
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(postScene, camera);
  },
};
/* 別の視点や場面を組むときに使う部品 */
export const kit = { THREE, scene, camera, renderer, key, warm, table, wall, MAKE, W, std, china, gold, brass, steel, darkWood, knobWood, glassMat, liquidMat, mesh, group, lathe, cyl, ring, liquid, glow, beanGeo, beans, grounds, tex, rnd, ROAST,
  setSize(w, h) { DOTS.w = w; DOTS.h = h; resize(); }, post };
window.stage = stage;
dispatchEvent(new Event('stage-ready'));
