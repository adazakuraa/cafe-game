/* マグの候補。内側の形(in)は液体の形にもなる。[半径, 高さ] */
import { kit } from './stage3d.js';
const { THREE, std, brass, mesh, group, lathe, ring, tex } = kit;
const STRAIGHT = [[0, 4], [19, 4], [21.8, 7], [22, 51]], BOWL = [[0, 4], [9, 4.2], [15.5, 8], [20, 16], [22.4, 28], [23.8, 40], [24.6, 51]];
const glaze = (c, r = 0.35, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: r < 0.5 ? 0.6 : 0, side: THREE.DoubleSide, ...o });
/* 外側と内側を別の色で塗る。t は厚み */
function body(inn, outer, outM, inM) { const top = inn.at(-1); return [lathe([...outer, [top[0] + 1.2, 52]], outM), lathe([...inn, [top[0] + 0.3, 51.8], [top[0] + 1.2, 52]], inM)]; }
/* 持ち手:断面が楕円の管を曲線に沿わせる */
function handle(pts, r, mat, flat = 1) { const m = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0))), 40, r, 14), mat); m.scale.z = flat; return m; }
function saucer(mat, rim) { const g = group(lathe([[0, 0.6], [14, 0.6], [15, 1.6], [26, 3.2], [35, 6.4], [36, 7], [35, 7.4], [25, 4.6], [13, 2.8], [0, 2.8]], mat)); if (rim) g.add(ring(35.8, 0.6, rim, 7)); return g; }
const speck = (base, dot, n) => tex(512, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 512, 256); for (let i = 0; i < n; i++) { const r = Math.random() * 1.7 + 0.3; g.fillStyle = dot + (Math.random() < 0.5 ? '88' : 'cc'); g.beginPath(); g.arc(Math.random() * 512, Math.random() * 256, r, 0, 7); g.fill(); } });
/* 正面に焼き付けた店の印(豆と湯気) */
function emblem(R, color) {
  const t = tex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.strokeStyle = g.fillStyle = color; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.ellipse(128, 142, 40, 56, 0.5, 0, 7); g.stroke(); g.beginPath(); g.moveTo(152, 96); g.bezierCurveTo(112, 124, 146, 160, 104, 188); g.stroke(); g.lineWidth = 6; for (const x of [100, 128, 156]) { g.beginPath(); g.moveTo(x, 68); g.bezierCurveTo(x - 13, 52, x + 13, 42, x, 24); g.stroke(); } g.lineWidth = 5; g.beginPath(); g.moveTo(58, 222); g.lineTo(198, 222); g.stroke(); });
  const m = mesh(new THREE.CylinderGeometry(R, R, 30, 24, 1, true, -0.62, 1.24), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.5 }), 0, 28, 0, false); return m;
}
export const MUGS = [
  { name: '今のマグ', in: STRAIGHT, make() { const a = glaze(0xe9dec6, 0.45), n = std(0x2f4664, { roughness: 0.4 }); return [...body(STRAIGHT, [[0, 0], [20, 0], [23, 2], [24.5, 8], [24.5, 50]], a, a), lathe([[24.7, 10], [24.9, 11], [24.9, 20], [24.7, 21]], n), ring(23.4, 0.9, n, 51.4), handle([[-23, 41], [-34, 40], [-38, 28], [-34, 17], [-23, 15]], 3.2, a)]; } },
  { name: '厚手の白マグ', in: STRAIGHT, make() { const a = glaze(0xf4efe4, 0.25); return [...body(STRAIGHT, [[0, 0], [18.5, 0], [19.5, 1.5], [22, 4], [25, 10], [25.6, 18], [25, 30], [24.9, 44], [25.3, 50]], a, a), ring(23.6, 1.5, a, 50.9), emblem(25.75, '#5a3424'), handle([[-24, 42], [-32, 43], [-38, 37], [-38, 25], [-33, 17], [-24, 14]], 3.9, a, 1.25)]; } },
  { name: '素焼きの二色マグ', in: STRAIGHT, make() { const a = glaze(0xf0ebdf, 0.3), c = glaze(0xffffff, 0.95, { map: speck('#b98a63', '#6b4228', 900) }), o = [[0, 0], [22.5, 0], [24.3, 1.6], [24.6, 4]]; return [lathe([...o, [24.6, 19.6]], c), lathe([[24.6, 19.4], [25, 20.4], [25, 50], [23.2, 52]], a), body(STRAIGHT, o, a, a)[1], handle([[-24, 44], [-36, 44], [-38, 41], [-38, 26], [-35, 23], [-24, 23]], 2.9, a, 1.5)]; } },
  { name: '黒マットと白', in: STRAIGHT, make() { const k = glaze(0x26272b, 0.75), w = glaze(0xf3eee2, 0.25); return [...body(STRAIGHT, [[0, 0], [20.5, 0], [22.6, 2.5], [24.2, 12], [24.2, 50]], k, w), handle([[-23.5, 43], [-33, 45], [-39, 36], [-36, 22], [-23.5, 14]], 2.3, k, 1.3)]; } },
  { name: '深緑のカップと受け皿', in: BOWL, saucer: true, make() { const d = glaze(0x1f4a3c, 0.2), w = glaze(0xf6f1e6, 0.2); return [saucer(d), ...body(BOWL, [[0, 2.6], [11, 2.6], [12, 4], [17.5, 8], [22, 16], [24.4, 28], [25.6, 40]], d, w), handle([[-24, 42], [-33, 45], [-38, 38], [-34, 27], [-22.5, 21]], 2.7, d, 1.2)]; } },
  { name: '純喫茶の紺帯', in: BOWL, saucer: true, make() { /* 生成りの磁器に、くすんだ紺の帯。模様は帯と近い色で、近くで見ると分かるくらいに */
    const w = glaze(0xe9e1d0, 0.42), n = glaze(0x2b3547, 0.55), b = [[0, 2.6], [11, 2.6], [12, 4], [17.5, 8], [22, 16], [24.4, 28], [25.6, 40]];
    const leaf = tex(1024, 128, (g) => { g.fillStyle = '#2b3547'; g.fillRect(0, 0, 1024, 128); g.strokeStyle = g.fillStyle = '#4a566b'; g.lineWidth = 5; for (let i = 0; i < 16; i++) { const x = i * 64; g.beginPath(); g.moveTo(x, 64); g.quadraticCurveTo(x + 16, i % 2 ? 30 : 98, x + 32, 64); g.quadraticCurveTo(x + 48, i % 2 ? 98 : 30, x + 64, 64); g.stroke(); g.beginPath(); g.ellipse(x + 32, i % 2 ? 92 : 36, 8, 14, 0.6, 0, 7); g.fill(); } });
    const band = mesh(new THREE.CylinderGeometry(25.95, 24.9, 12, 64, 1, true), new THREE.MeshStandardMaterial({ map: leaf, roughness: 0.6 }), 0, 36.5);
    return [saucer(w, n), ring(29, 0.45, n, 5.2), ...body(BOWL, b, w, w), band, ring(25.3, 0.55, n, 51.8), handle([[-24.5, 42], [-34, 46], [-38, 39], [-34, 29], [-22.5, 21]], 2.3, w, 1.2)]; } },
  { name: '粉引きの手びねり', in: STRAIGHT, make() { const s = glaze(0xffffff, 0.6, { map: speck('#e4dac6', '#6d4a30', 700) }), b = glaze(0x7a4a2c, 0.5); return [...body(STRAIGHT, [[0, 0], [17, 0], [18, 3], [23.4, 7], [25.6, 15], [25, 26], [25.5, 38], [24.6, 50]], s, s), ring(23.4, 1.15, b, 51.3), lathe([[0, -0.1], [17.3, -0.1], [18.4, 3.2], [19.5, 4.2]], b), handle([[-24, 40], [-33, 42], [-38, 34], [-35, 22], [-24, 15]], 3.3, s, 1.3)]; } },
];
export const radiusAt = (inn, y) => { for (let i = 1; i < inn.length; i++) if (y <= inn[i][1]) { const [a, b] = [inn[i - 1], inn[i]]; return a[0] + (b[0] - a[0]) * ((y - a[1]) / Math.max(0.01, b[1] - a[1])); } return inn.at(-1)[0]; };
