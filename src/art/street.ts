// 窓の外。すりガラス越しの、道向かいのれんがの建物と街灯。形がぼんやり分かる程度にする。
// 座標は壁の上の位置に対応し、横200 x 縦200ドット。窓は列37〜163、行10〜178が見える。
export type ViewTime = 'morning' | 'evening' | 'night' | 'rain';

/** 昼の色で描いてから、時間帯の色を掛け合わせる。実際の街に近いよう、色味は控えめに変える。 */
const light: Record<ViewTime, { sky: [string, string]; tint: string; lit: string | null; lamp: boolean }> = {
  morning: { sky: ['#b2c6d6', '#e4e6e0'], tint: '#f4f4f0', lit: null, lamp: false },
  evening: { sky: ['#98a6ba', '#dcc8b0'], tint: '#c8b8ac', lit: '#e4d0a8', lamp: false },
  night: { sky: ['#14171f', '#272b35'], tint: '#46444a', lit: '#dcbc84', lamp: true },
  rain: { sky: ['#242932', '#40454e'], tint: '#3e4248', lit: '#d4b680', lamp: true },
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

function building(g: G, glows: Glow[]): void {
  rect(g, 0, 38, 200, 124, '#a4604a');
  for (let y = 40; y < 160; y += 5) for (let x = (y / 5) % 2 ? 0 : -6; x < 200; x += 13) rect(g, x, y, 12, 4, (x + y) % 3 ? '#ad6850' : '#94543f');
  rect(g, 0, 34, 200, 7, '#d8c8aa'); rect(g, 0, 102, 200, 5, '#d8c8aa');
  for (const x of [22, 62, 102, 142, 182]) pane(g, glows, x, 56, 18, 34, '#e4d6ba');
  for (const [x, w] of [[14, 52], [82, 40], [138, 52]]) pane(g, glows, x, 118, w, 40, '#3c4a40');
  rect(g, 12, 110, 56, 7, '#3f5c4a'); rect(g, 136, 110, 56, 7, '#7a3a34');
}

function streetLamp(g: G, on: boolean): void {
  rect(g, 50, 96, 3, 76, '#2c2a2c'); rect(g, 45, 88, 13, 10, on ? '#ffe2a4' : '#c8d0d4'); rect(g, 44, 85, 15, 4, '#2c2a2c');
  if (!on) return;
  const halo = g.createRadialGradient(51.5, 93, 2, 51.5, 93, 26);
  halo.addColorStop(0, 'rgba(255,214,140,.75)'); halo.addColorStop(1, 'rgba(255,214,140,0)');
  g.fillStyle = halo; g.fillRect(24, 66, 56, 56);
}

/** 空、向かいの建物、道路、街灯を1枚に描く */
export function drawStreet(time: ViewTime): HTMLCanvasElement {
  const l = light[time];
  return canvas((g) => {
    const glows: Glow[] = [];
    const sky = g.createLinearGradient(0, 0, 0, 70);
    sky.addColorStop(0, l.sky[0]); sky.addColorStop(1, l.sky[1]);
    const town = canvas((t) => {
      building(t, glows);
      road(t);
      t.globalCompositeOperation = 'multiply';
      rect(t, 0, 0, 200, 200, l.tint);
    });
    // 掛け合わせは透明な所にも色がつくので、建物の形で切り抜く
    const shape = canvas((s) => { building(s, []); road(s); });
    const t = town.getContext('2d')!;
    t.globalCompositeOperation = 'destination-in';
    t.drawImage(shape, 0, 0);
    g.fillStyle = sky;
    g.fillRect(0, 0, 200, 200);
    g.drawImage(town, 0, 0);
    if (l.lit) glows.forEach(([x, y, w, h], i) => { if ((i * 7) % 5 > 1) rect(g, x, y, w, h, l.lit!); });
    if (time === 'rain') for (const [x, y, w, h] of glows) rect(g, x, 178 + (y % 12), w * 0.5, h * 0.4, 'rgba(255,200,112,.35)');
    streetLamp(g, l.lamp);
  });
}
