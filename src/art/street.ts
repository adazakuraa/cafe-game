// 窓の外。店の中から見えるのは、道路と向かいの建物くらい。はっきり見せないよう、描いたあと強くぼかす。
// 座標は壁の上の位置に対応し、横200 x 縦200ドット。窓は列37〜163、行10〜178が見える。
export type ViewTime = 'morning' | 'evening' | 'night' | 'rain';

export const streets = {
  brick: 'れんがの建物', shop: '古い商店', stone: '石造りの洋館', trees: '並木通り', frost: 'すりガラス',
} as const;
export type StreetId = keyof typeof streets;

/** 昼の色で描いてから、時間帯の色を掛け合わせる */
const light: Record<ViewTime, { sky: [string, string]; tint: string; lit: string | null; lamp: boolean }> = {
  morning: { sky: ['#a9cde4', '#eef0e4'], tint: '#ffffff', lit: null, lamp: false },
  evening: { sky: ['#8a6ca8', '#ffc488'], tint: '#dc9a90', lit: '#ffd487', lamp: true },
  night: { sky: ['#0c1030', '#2c3260'], tint: '#3c4474', lit: '#ffc870', lamp: true },
  rain: { sky: ['#1a2038', '#3c4664'], tint: '#3a4262', lit: '#ffc870', lamp: true },
};

const leaves: Record<ViewTime, [string, string, string]> = {
  morning: ['#5c8456', '#78a06a', '#4a7048'], evening: ['#6c5a40', '#8c7048', '#503c34'],
  night: ['#16282c', '#203438', '#101c22'], rain: ['#141f28', '#1c2c32', '#0e161e'],
};

type G = CanvasRenderingContext2D;
type Glow = [x: number, y: number, w: number, h: number];

const canvas = (draw: (g: G) => void): HTMLCanvasElement => {
  const c = document.createElement('canvas');
  c.width = c.height = 200;
  draw(c.getContext('2d')!);
  return c;
};
const rect = (g: G, x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const disc = (g: G, x: number, y: number, r: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
const arch = (g: G, x: number, y: number, w: number, h: number, c: string) => {
  g.fillStyle = c; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); g.fill();
};

/** 窓ガラス。あとで灯りをともせるように位置を覚えておく。 */
function pane(g: G, glows: Glow[], x: number, y: number, w: number, h: number, frame: string): void {
  rect(g, x - 2, y - 2, w + 4, h + 4, frame);
  rect(g, x, y, w, h, '#6d8494');
  rect(g, x, y, w, h * 0.35, '#93a9b6');
  rect(g, x + w / 2 - 0.5, y, 1.5, h, frame);
  glows.push([x, y, w, h]);
}

function road(g: G): void {
  rect(g, 0, 160, 200, 12, '#b9ad9c');
  rect(g, 0, 172, 200, 28, '#7c756e');
}

function building(g: G, id: StreetId, glows: Glow[]): void {
  if (id === 'brick' || id === 'frost') {
    rect(g, 0, 38, 200, 124, '#a4604a');
    for (let y = 40; y < 160; y += 5) for (let x = (y / 5) % 2 ? 0 : -6; x < 200; x += 13) rect(g, x, y, 12, 4, (x + y) % 3 ? '#ad6850' : '#94543f');
    rect(g, 0, 34, 200, 7, '#d8c8aa'); rect(g, 0, 102, 200, 5, '#d8c8aa');
    for (const x of [22, 62, 102, 142, 182]) pane(g, glows, x, 56, 18, 34, '#e4d6ba');
    for (const [x, w] of [[14, 52], [82, 40], [138, 52]]) pane(g, glows, x, 118, w, 40, '#3c4a40');
    rect(g, 12, 110, 56, 7, '#3f5c4a'); rect(g, 136, 110, 56, 7, '#7a3a34');
  } else if (id === 'shop') {
    for (const [x, w, top, wall] of [[-6, 82, 56, '#cdb894'], [76, 62, 46, '#8f7058'], [138, 70, 62, '#b9a98c']] as const) {
      rect(g, x, top, w, 162 - top, wall);
      g.fillStyle = '#4c5660'; g.beginPath(); g.moveTo(x - 6, top + 4); g.lineTo(x + 6, top - 12); g.lineTo(x + w - 6, top - 12); g.lineTo(x + w + 6, top + 4); g.fill();
      for (let tx = x; tx < x + w; tx += 6) rect(g, tx, top - 11, 2, 14, '#3c444e');
      for (let wx = x + 8; wx < x + w - 18; wx += 24) pane(g, glows, wx, top + 14, 17, 22, '#5a4232');
      rect(g, x - 2, top + 48, w + 4, 8, '#5a6470');
      pane(g, glows, x + 6, top + 64, w - 12, 160 - top - 66, '#4a3628');
    }
    for (const [x, c] of [[12, '#33506a'], [146, '#8a3c32']] as const) for (let i = 0; i < 5; i++) rect(g, x + i * 10, 124, 9, 16, c);
  } else if (id === 'stone') {
    rect(g, 0, 30, 200, 132, '#cfc6b2');
    for (let y = 36; y < 160; y += 11) rect(g, 0, y, 200, 1, '#b8ae98');
    rect(g, 0, 24, 200, 8, '#e4dcc8'); rect(g, 0, 98, 200, 7, '#e4dcc8');
    for (let x = 0; x < 200; x += 10) rect(g, x, 32, 5, 5, '#b8ae98');
    for (const x of [26, 66, 114, 154]) { arch(g, x - 3, 47, 26, 47, '#e8e0cc'); pane(g, glows, x + 1, 62, 18, 28, '#6a5a48'); arch(g, x + 1, 51, 18, 12, '#7d929e'); }
    for (const x of [6, 46, 166]) rect(g, x, 32, 8, 130, '#ded6c2');
    for (const x of [16, 130]) { arch(g, x, 112, 40, 50, '#6a5a48'); arch(g, x + 4, 116, 32, 46, '#70889a'); glows.push([x + 4, 130, 32, 30]); }
    arch(g, 82, 114, 32, 48, '#5a3f30');
  } else {
    rect(g, 0, 52, 200, 110, '#c9bca4');
    rect(g, 0, 46, 200, 8, '#7a6a5c');
    for (const x of [16, 52, 88, 124, 160]) { pane(g, glows, x, 66, 20, 26, '#6a5a4a'); pane(g, glows, x, 112, 20, 38, '#4a4a3e'); }
  }
}

/** 建物の手前に立つ物(街灯、並木、電柱) */
function front(g: G, id: StreetId, time: ViewTime): void {
  const l = light[time];
  if (id === 'trees') {
    for (const [x, r] of [[44, 27], [158, 31], [104, 15]]) {
      rect(g, x - 3, 110, 6, 58, '#5a4636');
      const [base, bright, shade] = leaves[time];
      for (const [dx, dy, s] of [[0, 0, 1], [-0.7, 0.35, 0.72], [0.7, 0.3, 0.75], [0.2, -0.6, 0.7]]) disc(g, x + dx * r, 92 + dy * r, r * s, base);
      for (let i = 0; i < 26; i++) disc(g, x + Math.sin(i * 2.4) * r * 0.9, 90 + Math.cos(i * 1.7) * r * 0.8, 3.5, i % 2 ? bright : shade);
    }
  } else if (id === 'shop') {
    rect(g, 128, 20, 4, 150, '#4a3e36'); rect(g, 116, 30, 28, 3, '#4a3e36');
  } else {
    rect(g, 50, 96, 3, 76, '#2c2a2c'); rect(g, 45, 88, 13, 10, l.lamp ? '#ffe2a4' : '#c8d0d4'); rect(g, 44, 85, 15, 4, '#2c2a2c');
  }
  if (l.lamp && id !== 'trees' && id !== 'shop') {
    const halo = g.createRadialGradient(51.5, 93, 2, 51.5, 93, 26);
    halo.addColorStop(0, 'rgba(255,214,140,.75)'); halo.addColorStop(1, 'rgba(255,214,140,0)');
    g.fillStyle = halo; g.fillRect(24, 66, 56, 56);
  }
}

/** 通りを行く人。ぼかして、ゆっくり横切らせる。 */
export function drawPasser(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 24; c.height = 48;
  const g = c.getContext('2d')!;
  disc(g, 12, 8, 6, '#2a2630');
  g.fillStyle = '#2a2630'; g.beginPath(); g.moveTo(7, 15); g.lineTo(17, 15); g.lineTo(21, 36); g.lineTo(3, 36); g.fill();
  rect(g, 7, 36, 4, 12, '#2a2630'); rect(g, 14, 36, 4, 12, '#2a2630');
  return c;
}

/** 奥(空と向かいの建物と道路)と手前(街灯や並木)の2枚 */
export function drawStreet(id: StreetId, time: ViewTime): HTMLCanvasElement[] {
  const l = light[time];
  const back = canvas((g) => {
    const glows: Glow[] = [];
    const sky = g.createLinearGradient(0, 0, 0, 70);
    sky.addColorStop(0, l.sky[0]); sky.addColorStop(1, l.sky[1]);
    const town = canvas((t) => {
      building(t, id, glows);
      road(t);
      t.globalCompositeOperation = 'multiply';
      rect(t, 0, 0, 200, 200, l.tint);
    });
    // 掛け合わせは透明な所にも色がつくので、建物の形で切り抜く
    const shape = canvas((s) => { building(s, id, []); road(s); });
    const t = town.getContext('2d')!;
    t.globalCompositeOperation = 'destination-in';
    t.drawImage(shape, 0, 0);
    g.fillStyle = sky;
    g.fillRect(0, 0, 200, 200);
    g.drawImage(town, 0, 0);
    if (l.lit) glows.forEach(([x, y, w, h], i) => { if ((i * 7) % 5 > 1) rect(g, x, y, w, h, l.lit!); });
    if (time === 'rain') for (const [x, y, w, h] of glows) rect(g, x, 178 + (y % 12), w * 0.5, h * 0.4, 'rgba(255,200,112,.35)');
  });
  const near = canvas((g) => front(g, id, time));
  return [back, near];
}
