/* 新メニュー候補の見本の絵。ゲームには読み込まない(choices/ の画像を撮るためだけに使う) */
import { kit } from './stage3d.js';
import { MUGS } from './mugs.js';
import { press } from './hand-scene.js';
const { THREE, MAKE, scene, std, steel, brass, glow, mesh, group, lathe, ring, tex } = kit;
const at = group(); at.position.set(-24, -52, 24); scene.add(at);
const tube = (pts, r, mat) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 40, r, 10), mat);
const disc = (r, y, draw) => { const m = mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshStandardMaterial({ map: tex(512, 512, draw), roughness: 0.55 }), 0, y, 0, false); m.rotation.x = -Math.PI / 2; return m; };
MUGS.push({ name: '銀の器', in: [[0, 24], [9, 24.5], [17, 29], [22, 38], [24, 51]], make: () => [lathe([[0, 0], [17, 0], [17.5, 1], [5, 4], [3, 9], [3.4, 18], [9, 22], [18, 27.5], [23.4, 37], [25.2, 52], [24.3, 51.6], [22, 38], [17, 29], [9, 24.5], [0, 24]], Object.assign(steel.clone(), { side: THREE.DoubleSide }))] });
export const MOCKS = {
  latte: { mug: 4, fill: 0.86, milk: 0.5, make() {
    return [disc(23.2, 44.8, (g) => { g.fillStyle = '#8a4f26'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#fbf2e2'; g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const y = 400 - i * 46, w = 150 - Math.abs(i - 2) * 20; g.lineWidth = 19; g.beginPath(); g.moveTo(256 - w, y - 46); g.quadraticCurveTo(256 - w * 0.5, y + 34, 256, y + 16); g.quadraticCurveTo(256 + w * 0.5, y + 34, 256 + w, y - 46); g.stroke(); } g.fillStyle = '#fbf2e2'; g.beginPath(); g.ellipse(256, 82, 26, 32, 0, 0, 7); g.fill(); g.strokeStyle = '#8a4f26'; g.lineWidth = 8; g.beginPath(); g.moveTo(256, 60); g.lineTo(256, 440); g.stroke(); }), jug(6, 64, -3)]; } },
  affogato: { mug: 7, fill: 0.55, milk: 0.1, make() {
    const ice = std(0xfbeecb, { roughness: 0.7 }), s = new THREE.SphereGeometry(15, 48, 32), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + Math.sin(y * 1.9 + Math.sin(x * 0.5) * 1.5) * 0.02 + (y < -5 ? 0.12 : 0); p.setXYZ(i, x * k, y * 0.95, z * k); } s.computeVertexNormals();
    const brown = std(0x4a210c, { roughness: 0.2 }); return [mesh(s, ice, 0, 45, 0), tube([[26, 92, -4], [13, 90, -2], [7, 78, 0], [5, 59, 1]], 1.5, brown), disc2(brown, 5, 59, 1), tube([[5, 59, 1], [9, 54, 7], [11, 46, 11], [12, 38, 13]], 1.7, brown), tube([[4, 59, 1], [-3, 56, 8], [-6, 48, 13], [-7, 38, 15]], 1.5, brown)]; } },
  mocha: { mug: 1, fill: 0.86, milk: 0.35, make() {
    const d = new THREE.SphereGeometry(21.3, 48, 20, 0, 6.3, 0, 1.57); d.scale(1, 0.34, 1); const choc = std(0x3a1a0c, { roughness: 0.18 }), lines = []; for (let i = -3; i <= 3; i++) for (const k of [0, 1]) { const q = i * 5.2, w = Math.sqrt(Math.max(0, 20 * 20 - q * q)), P = []; for (let j = -6; j <= 6; j++) { const a = (j / 6) * w, x = k ? q : a, z = k ? a : q; P.push([x, 46.4 + 7.3 * Math.sqrt(Math.max(0, 1 - (x * x + z * z) / 455)), z]); } lines.push(tube(P, 0.75, choc)); }
    return [mesh(d, std(0xfff6e6, { roughness: 0.6 }), 0, 45.6, 0), ...lines, tube([[18, 92, 4], [15.6, 76, 4], [15.6, 51, 4]], 0.7, choc), bottle(choc)]; } },
  marsh: { mug: 6, fill: 0.84, milk: 0.4, make() {
    const top = tex(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 6, 64, 64, 66); q.addColorStop(0, '#9a5420'); q.addColorStop(0.55, '#d79a50'); q.addColorStop(1, '#f3dfbd'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }), side = std(0xfbf3e6, { roughness: 0.8 }), cap = new THREE.MeshStandardMaterial({ map: top, roughness: 0.7 });
    const m = (x, z, a, done) => { const q = mesh(new THREE.CylinderGeometry(7, 7.2, 9, 28), done ? [side, cap, side] : side, x, 47.5, z); q.rotation.set(a * 0.16, a, a * 0.12); return q; };
    const torch = group(mesh(new THREE.CylinderGeometry(3, 3, 24, 20), brass, 0, 20), mesh(new THREE.CylinderGeometry(6, 6, 20, 20), std(0x9c2f24, { roughness: 0.4 }), 0, 40)); torch.position.set(15, 64, 0); torch.rotation.z = -0.75;
    const f1 = glow(0x4a7cff), f2 = glow(0xffb04a); f1.scale.set(15, 26, 1); f1.position.set(13, 66, 4); f2.scale.set(13, 16, 1); f2.position.set(9, 57, 5); return [m(-10, -6, 1, 1), m(5, -11, 2, 1), m(10, 4, 0.5, 1), m(-4, 9, 1.6, 0), torch, f1, f2]; } },
  miel: { mug: 2, fill: 0.84, milk: 0.55, make() {
    const honey = new THREE.MeshStandardMaterial({ color: 0xe08a12, roughness: 0.12, emissive: 0x7a3c00, emissiveIntensity: 0.6 }), wood = std(0xa8693a, { roughness: 0.7 }), dip = group(mesh(new THREE.CylinderGeometry(1.4, 1.4, 50, 14), wood, 0, 36)); for (let i = 0; i < 6; i++) dip.add(mesh(new THREE.CylinderGeometry(6.4 - Math.abs(i - 2.5) * 0.9, 6.4 - Math.abs(i - 2.5) * 0.9, 1.7, 24), i % 2 ? honey : wood, 0, i * 2.5)); dip.position.set(3, 72, 0); dip.rotation.z = -0.7;
    const sp = []; for (let i = 0; i < 90; i++) { const a = i * 0.24, r = 2 + i * 0.14; sp.push([Math.cos(a) * r, 43.9, Math.sin(a) * r]); } const cin = mesh(new THREE.CylinderGeometry(2.4, 2.4, 50, 20, 1, true, 0, 5.3), std(0x8a4a20, { roughness: 0.9, side: THREE.DoubleSide }), -13, 56, -9); cin.rotation.set(-0.15, 0, 0.35);
    return [disc(21.3, 43.2, (g) => { g.fillStyle = '#d8b286'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 1400; i++) { const a = Math.random() * 6.3, r = Math.random() ** 0.7 * 190; g.fillStyle = Math.random() < 0.5 ? '#8a4a20' : '#a8622c'; g.fillRect(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 4, 4); } }), tube(sp, 0.85, honey), tube([[3, 72, 0], [3.3, 60, 0.5], [2, 44, 0]], 0.8, honey), dip, cin]; } },
};
/* 工程ごと違うメニューの見本 */
const copper = std(0xb8683c, { metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide }), wood = std(0x4a2614, { roughness: 0.5 }), white = std(0xf1ebdf, { roughness: 0.35, side: THREE.DoubleSide });
const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z), rod = (r, h, m, x, y, z, s = 28) => mesh(new THREE.CylinderGeometry(r, r, h, s), m, x, y, z);
MUGS.push({ name: 'なし', in: MUGS[4].in, make: () => [group()] });
export const NEW = {
  lever() {
    const red = std(0x5c2a24, { roughness: 0.35 }), dark = std(0x2c2a2b, { metalness: 0.6, roughness: 0.4 });
    const ice = mesh(new THREE.SphereGeometry(12, 40, 24), std(0xfbeecb, { roughness: 0.7 }), 0, 32, 6), sh = Object.assign(steel.clone(), { side: THREE.DoubleSide });
    const coupe = lathe([[0, 8], [13, 8], [13.5, 9], [4, 11.5], [3, 18], [9, 21], [17, 27], [20, 37], [19.2, 37], [16, 28], [0, 22]], sh); coupe.position.z = 6;
    const lev = tube([[0, 96, -4], [0, 108, 2], [3, 126, 16], [6, 140, 34]], 2.1, steel), knob = mesh(new THREE.CylinderGeometry(3.6, 2.6, 18, 20), wood, 7, 146, 41); knob.rotation.x = 0.85;
    const hnd = mesh(new THREE.CylinderGeometry(3.6, 2.8, 30, 20), wood, 0, 66, 38); hnd.rotation.x = 1.42;
    const g = rod(8, 3, white, 30, 104, -8); g.rotation.x = 1.57; const gr = ring(8, 1.1, brass, 0); gr.position.set(30, 104, -6); gr.rotation.x = 0; const nd = box(1, 6, 0.6, dark, 31, 106, -5.4); nd.rotation.z = -0.5;
    return [box(92, 7, 62, dark, 4, 3.5, -4), box(54, 1.6, 34, steel, 0, 7.6, 8), rod(25, 62, red, 30, 62, -24, 48), mesh(new THREE.SphereGeometry(25, 40, 16, 0, 6.3, 0, 1.57), steel, 30, 93, -24), ring2(25.4, 1.3, 30, 92), ring2(25.4, 1.3, 30, 32), rod(5, 30, brass, 30, 20, -24), box(40, 15, 15, steel, 8, 84, -14), rod(13, 30, steel, 0, 86, -2), rod(15, 7, steel, 0, 70, -2), rod(13.5, 7, steel, 0, 63.5, -2), hnd, lev, knob, g, gr, nd, coupe, ice, tube([[-3, 60, 0], [-3, 52, 3], [-3, 43.5, 6]], 0.9, std(0x54260c, { roughness: 0.2 })), tube([[3, 60, 0], [3, 52, 3], [3, 43.5, 6]], 0.9, std(0x54260c, { roughness: 0.2 })), at2(disc2(std(0x5a2a10, { roughness: 0.2 }), 0, 43.3, 6), 1.1)];
  },
  turk() {
    const sand = new THREE.MeshStandardMaterial({ roughness: 1, map: tex(256, 256, (g) => { g.fillStyle = '#cfa468'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { g.fillStyle = Math.random() < 0.5 ? '#b98a4e' : '#e2bd84'; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); } }) });
    const foam = mesh(new THREE.SphereGeometry(14.2, 40, 20, 0, 6.3, 0, 1.57), new THREE.MeshStandardMaterial({ roughness: 0.7, map: tex(256, 256, (g) => { g.fillStyle = '#a8713f'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 500; i++) { g.fillStyle = ['#8a5228', '#c08a54', '#6f3d1a'][i % 3]; g.beginPath(); g.arc(Math.random() * 256, Math.random() * 256, Math.random() * 4 + 1, 0, 7); g.fill(); } }) }), 0, 56, 4); foam.scale.y = 0.5;
    const pot = lathe([[0, 16], [20, 16], [23, 20], [22, 32], [14, 46], [13.5, 50], [17, 57], [16, 57], [12.6, 50]], copper); pot.position.z = 4; const h = tube([[16, 51, 4], [34, 58, 7], [62, 70, 12]], 2.2, brass);
    const cup = (x, z) => group(lathe([[0, 1], [15, 1], [16, 2.5], [0, 2.5]], white), lathe([[0, 2.5], [6, 2.5], [9, 9], [10.5, 19], [9.7, 19], [0, 5]], white), ring(10.2, 0.5, std(0x2b3547), 19)); const c = cup(); c.position.set(48, 0, 46);
    const rings = [26, 30, 34].map((r) => { const q = ring(r, 0.7, sand, 18.2); q.position.z = 4; return q; });
    return [rod(50, 16, brass, 0, 9, 4, 64), ring3(50, 1.8, 17, 4), rod(47.5, 1, sand, 0, 17.6, 4, 64), ...rings, pot, foam, h, c];
  },
  siphon() { const s = MAKE.siphon(); s.set({ water: 1, raise: 0.62, col: new THREE.Color(0x6a3412), fire: true, heat: 1, swirl: 0.3, t: 1.3 }); const p = box(3, 92, 7, std(0xb98a52, { roughness: 0.8 }), 9, 128, 4); p.rotation.z = -0.22; return [s, p]; },
  whip() {
    const cream = std(0xc08a50, { roughness: 0.6 }), bowl = lathe([[0, 1], [14, 1], [15, 3], [27, 14], [33, 30], [31.6, 30], [25, 15], [0, 5]], std(0x6b7a72, { roughness: 0.4, side: THREE.DoubleSide })); bowl.position.set(14, 0, 6);
    const P = new THREE.PlaneGeometry(62, 62, 70, 70); P.rotateX(-1.5708); const q = P.attributes.position; for (let i = 0; i < q.count; i++) { let x = q.getX(i), z = q.getZ(i), r = Math.hypot(x, z); if (r > 29) { x *= 29 / r; z *= 29 / r; r = 29; q.setX(i, x); q.setZ(i, z); } const a = Math.atan2(z, x); q.setY(i, 21 + Math.sin(r * 0.75 - a * 2) * 1.5 * (1 - r / 32) + 7 * Math.exp(-((x + 7) ** 2 + (z - 4) ** 2) / 50)); } P.computeVertexNormals(); const c = mesh(P, cream, 14, 0, 6);
    const w = group(rod(3.2, 40, wood, 0, 62, 0)); for (let i = 0; i < 5; i++) { const t = tube([[0, 42, 0], [9, 26, 0], [9.5, 12, 0], [0, 3, 0], [-9.5, 12, 0], [-9, 26, 0], [0, 42, 0]], 0.6, steel); t.rotation.y = (i * Math.PI) / 5; w.add(t); } w.position.set(20, 18, 4); w.rotation.z = -0.5;
    const glass = group(rod(14.5, 32, std(0xf3ebdc, { roughness: 0.4 }), 0, 18, 0), rod(14.5, 6, cream, 0, 37, 0), lathe([[0, 0], [15, 0], [15.6, 2], [16.4, 50], [15.8, 50]], kit.glassMat)), top = mesh(new THREE.SphereGeometry(14.5, 32, 16, 0, 6.3, 0, 1.57), cream, 0, 40, 0); top.scale.y = 0.4; glass.add(top); glass.position.set(-46, 0, 4); return [bowl, c, w, glass];
  },
};
const ring2 = (r, t, x, y) => { const m = ring(r, t, brass, y); m.position.set(x, y, -24); return m; }, ring3 = (r, t, y, z) => { const m = ring(r, t, brass, y); m.position.z = z; return m; }, at2 = (m, k) => { m.scale.multiplyScalar(k); return m; };
function disc2(mat, x, y, z) { const m = mesh(new THREE.SphereGeometry(6, 24, 12), mat, x, y, z); m.scale.y = 0.22; return m; }
function bottle(choc) { const b = group(mesh(new THREE.ConeGeometry(3, 14, 20), std(0xd8b070), 0, 7), mesh(new THREE.CylinderGeometry(9, 9, 34, 28), choc, 0, 32)); b.children[0].rotation.x = Math.PI; b.position.set(18, 92, 4); b.rotation.z = -0.5; return b; }
function jug(x, y, z) { const s = Object.assign(steel.clone(), { side: THREE.DoubleSide }), g = group(lathe([[0, 0], [17, 0], [18.5, 2], [18, 20], [14.5, 36], [16, 47]], s), ring(16, 0.9, steel, 47)); const c = mesh(new THREE.ConeGeometry(6, 15, 20, 1, true), s, -15.5, 43); c.rotation.z = 2.5; const inn = mesh(new THREE.CylinderGeometry(14, 14, 0.6, 32), std(0xf6efe0), 0, 40); g.add(c, inn); g.rotation.z = 1.35; g.position.set(x + 48, y, z); return group(g, tube([[x + 5, y + 21, z], [x + 1, y + 8, z + 1], [x - 1, 45, z + 2]], 1.3, std(0xfbf4e6))); }
export function show(k) { at.clear(); if (NEW[k]) { press.scale.setScalar(0.001); at.add(...NEW[k]()); return { mug: MUGS.length - 1, fill: 0, milk: 0, view: 'show' }; } if (k) at.add(...MOCKS[k].make()); return k && MOCKS[k]; }
