/* 店のカップ。生成りの磁器に、青い蔓草の染付と受け皿 */
import { kit } from './stage3d.js';
const { THREE, mesh, group, lathe, ring, tex } = kit;
/* 内側の形は液体の形にもなる。[半径, 高さ] */
export const INNER = [[0, 4], [9, 4.2], [15.5, 8], [20, 16], [22.4, 28], [23.8, 40], [24.6, 51]];
const glaze = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.42, clearcoat: 0.5, side: THREE.DoubleSide, ...o });
const CREAM = glaze('#e9e1d0'), BLUE = glaze('#4a78a8');
/* 蔓草の絵。外側の、縁(y=0)から高台(y=256)までに巻く。y は蔓の高さ、a は振れ幅、n はくり返し */
const vine = (y, a, n, w) => glaze(0xffffff, { map: tex(1024, 256, (g) => {
  g.fillStyle = '#e9e1d0'; g.fillRect(0, 0, 1024, 256); g.strokeStyle = g.fillStyle = '#4a78a8'; g.lineWidth = w; g.lineCap = 'round'; const L = 1024 / n;
  for (let i = 0; i < n; i++) { const x = i * L, s = i % 2 ? -1 : 1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y + a * s, x + L, y); g.stroke(); for (const [px, d, r] of [[0.3, 0.55, 0.7], [0.66, -0.5, -0.6]]) { g.beginPath(); g.ellipse(x + L * px, y + a * s * d, a * 0.2, a * 0.42, r * s, 0, 7); g.fill(); } }
}) });
const side = (pts, mat) => lathe(new THREE.SplineCurve(pts.map((p) => new THREE.Vector2(...p))).getSpacedPoints(40).map((p) => [p.x, p.y]), mat);
const handle = (pts, r) => { const m = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0))), 40, r, 14), CREAM); m.scale.z = 1.2; return m; };
export const makeMug = () => group(
  lathe([[0, 0.6], [14, 0.6], [15, 1.6], [26, 3.2], [35, 6.4], [36, 7], [35, 7.4], [25, 4.6], [13, 2.8], [0, 2.8]], CREAM), ring(35.6, 0.5, BLUE, 7.1),
  lathe([[0, 2.6], [11, 2.6], [12, 4]], CREAM), side([[12, 4], [17.5, 8], [22, 16], [24.4, 28], [25.6, 40], [25.8, 52]], vine(88, 52, 12, 6)), lathe([...INNER, [24.9, 51.8], [25.8, 52]], CREAM), ring(25.3, 0.55, BLUE, 51.8),
  handle([[-24.5, 42], [-34, 46], [-38, 39], [-34, 29], [-22.5, 21]], 2.3));
/* トルココーヒーの小さなカップ */
export const makeDemitasse = () => group(
  lathe([[0, 1], [20, 1], [23, 3.4], [22, 4], [0, 2.6]], CREAM), ring(22.6, 0.4, BLUE, 3.6),
  lathe([[0, 2.6], [9, 2.6]], CREAM), side([[9, 2.6], [13, 12], [15.6, 28]], vine(105, 62, 10, 9)), lathe([[15.6, 28], [14.6, 28], [12, 12], [0, 5]], CREAM), ring(15.1, 0.5, BLUE, 28),
  handle([[-14.5, 23], [-22, 24], [-21, 14], [-13, 12]], 1.4));
export const radiusAt = (y) => { for (let i = 1; i < INNER.length; i++) if (y <= INNER[i][1]) { const [a, b] = [INNER[i - 1], INNER[i]]; return a[0] + (b[0] - a[0]) * ((y - a[1]) / Math.max(0.01, b[1] - a[1])); } return INNER.at(-1)[0]; };
