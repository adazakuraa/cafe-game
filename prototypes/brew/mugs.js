/* カップの候補。どれも同じ丸い形と受け皿で、絵付けだけが違う。内側の形(in)は液体の形にもなる。[半径, 高さ] */
import { kit } from './stage3d.js';
const { THREE, mesh, group, lathe, ring, tex } = kit;
const BOWL = [[0, 4], [9, 4.2], [15.5, 8], [20, 16], [22.4, 28], [23.8, 40], [24.6, 51]], CREAM = '#e9e1d0', BLUE = '#4a78a8';
const glaze = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.42, clearcoat: 0.5, side: THREE.DoubleSide, ...o });
/* 外側は、縁(y=0)から高台(y=256)までを一枚の絵として巻く */
const SIDE = new THREE.SplineCurve([[12, 4], [17.5, 8], [22, 16], [24.4, 28], [25.6, 40], [25.8, 52]].map((p) => new THREE.Vector2(...p))).getSpacedPoints(40).map((p) => [p.x, p.y]);
function cup({ paint, rim = BLUE, dish = CREAM, line = BLUE, relief }) {
  const w = glaze(CREAM), side = glaze(0xffffff, { map: tex(1024, 256, (g) => { g.fillStyle = CREAM; g.fillRect(0, 0, 1024, 256); paint?.(g); }) }), out = lathe(SIDE, side);
  if (relief) { const p = out.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), k = 1 + Math.cos(Math.atan2(z, x) * relief) * 0.05 * THREE.MathUtils.smoothstep(y, 6, 14) * (1 - THREE.MathUtils.smoothstep(y, 40, 45)); p.setX(i, x * k); p.setZ(i, z * k); } out.geometry.computeVertexNormals(); }
  const handle = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-24.5, 42], [-34, 46], [-38, 39], [-34, 29], [-22.5, 21]].map(([x, y]) => new THREE.Vector3(x, y, 0))), 40, 2.3, 14), w); handle.scale.z = 1.2;
  const plate = lathe([[0, 0.6], [14, 0.6], [15, 1.6], [26, 3.2], [35, 6.4], [36, 7], [35, 7.4], [25, 4.6], [13, 2.8], [0, 2.8]], glaze(dish)), parts = [plate, lathe([[0, 2.6], [11, 2.6], [12, 4]], w), out, lathe([...BOWL, [24.9, 51.8], [25.8, 52]], w), handle];
  if (rim) parts.push(ring(25.3, 0.55, glaze(rim), 51.8)); if (line) parts.push(ring(35.6, 0.5, glaze(line), 7.1)); return parts;
}
const bar = (g, c, y, h) => { g.fillStyle = c; g.fillRect(0, y, 1024, h); };
/* 蔓草。n 回くり返す */
function vine(g, c, y, a, n, w) { const L = 1024 / n; g.strokeStyle = g.fillStyle = c; g.lineWidth = w; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = i * L, s = i % 2 ? -1 : 1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y + a * s, x + L, y); g.stroke(); for (const [px, d, r] of [[0.3, 0.55, 0.7], [0.66, -0.5, -0.6]]) { g.beginPath(); g.ellipse(x + L * px, y + a * s * d, a * 0.2, a * 0.42, r * s, 0, 7); g.fill(); } } }
const make = (o) => () => cup(o);
export const MUGS = [
  { name: '縁の線だけ', make: make({ paint: (g) => bar(g, BLUE, 26, 6) }) },
  { name: '細い二本線', make: make({ paint: (g) => { bar(g, BLUE, 62, 11); bar(g, BLUE, 84, 5); } }) },
  { name: '淡い青灰の帯', make: make({ paint: (g) => { bar(g, '#93abbd', 54, 62); vine(g, '#dfe6e6', 85, 30, 14, 5); } }) },
  { name: '染付の蔓草', make: make({ paint: (g) => vine(g, BLUE, 88, 52, 12, 6) }) },
  { name: '青磁の塗り分け', make: make({ rim: null, line: null, dish: '#9db5a6', paint: (g) => { bar(g, '#9db5a6', 118, 138); bar(g, '#b9c8b9', 112, 7); } }) },
  { name: '白のしのぎ', make: make({ relief: 20, paint: (g) => { for (let i = 0; i < 20; i++) { const x = ((i + 0.5) * 1024) / 20, q = g.createLinearGradient(x - 22, 0, x + 22, 0); q.addColorStop(0, '#b9ad9600'); q.addColorStop(0.5, '#b9ad96'); q.addColorStop(1, '#b9ad9600'); g.fillStyle = q; g.fillRect(x - 22, 62, 44, 176); } } }) },
].map((m) => ({ ...m, in: BOWL }));
export const radiusAt = (inn, y) => { for (let i = 1; i < inn.length; i++) if (y <= inn[i][1]) { const [a, b] = [inn[i - 1], inn[i]]; return a[0] + (b[0] - a[0]) * ((y - a[1]) / Math.max(0.01, b[1] - a[1])); } return inn.at(-1)[0]; };
