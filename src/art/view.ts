// 窓の外の景色。写実ではなく、物語の挿絵のような港町。奥から 空 / 海と浮き島 / 丘の町 / 手前の屋根 の4枚。
// 座標は壁の上の位置に対応し、横200 x 縦200ドット。窓は列25〜175、行40〜178が素通し(上はアーチの色ガラス)。
// 客が中央に座るので、見せたい物は左右と上に置く。
export type ViewTime = 'morning' | 'evening' | 'night' | 'rain';

type Palette = {
  sky: string[]; cloud: [light: string, base: string, shade: string]; orb: [string, string]; halo: string;
  isle: [top: string, rock: string]; sea: [string, string]; glint: string;
  far: string; town: string[]; roof: string[]; near: string; rim: string; lit: string | null;
};

const night: Palette = {
  sky: ['#0a0c2e', '#141650', '#23236e', '#3a3488', '#5a48a0', '#8a66ae'], cloud: ['#a99ad8', '#6a5cae', '#453c86'],
  orb: ['#fff8e0', '#d8d4ee'], halo: '#8a86d8', isle: ['#3f6a86', '#2a2c5a'], sea: ['#25286a', '#141650'], glint: '#c8c4ff',
  far: '#33307a', town: ['#3a3270', '#2c2862', '#463a7a'], roof: ['#1a1846', '#2a1c4e', '#1c2050'], near: '#100e30', rim: '#8a86d8', lit: '#ffd278',
};

export const palettes: Record<ViewTime, Palette> = {
  morning: {
    sky: ['#2c6cb8', '#3c86cc', '#589ed8', '#7ab8e0', '#a8d2e2', '#e8d8ac'], cloud: ['#e4e8e4', '#c4d8e8', '#86aed4'],
    orb: ['#dcecf4', '#a4c4e0'], halo: '#8cc0e4', isle: ['#5c9c5c', '#6a6c94'], sea: ['#3c8cb4', '#226494'], glint: '#d4ecec',
    far: '#6890b4', town: ['#d4c4a4', '#d0b094', '#b8c8cc'], roof: ['#a84c3c', '#346c8c', '#a46c34'], near: '#423c60', rim: '#f0d8a0', lit: null,
  },
  evening: {
    sky: ['#2c2470', '#5c3490', '#a44494', '#e4607c', '#ff9460', '#ffd478'], cloud: ['#ffd8a0', '#f4808c', '#8a4690'],
    orb: ['#fffbe0', '#ffd070'], halo: '#ff9a68', isle: ['#a4607c', '#4a2c68'], sea: ['#c0587c', '#4a2c70'], glint: '#ffe0a0',
    far: '#8c4484', town: ['#b45c70', '#94487a', '#c87060'], roof: ['#4a2258', '#662a58', '#382458'], near: '#2a1440', rim: '#ffb468', lit: '#ffdc84',
  },
  night,
  rain: { ...night, sky: ['#080a1e', '#101434', '#1a204a', '#262e5c', '#343c6c', '#48507c'], halo: '#4a5488', cloud: ['#4c5486', '#333a68', '#222850'] },
};

type Rect = (x: number, y: number, w: number, h: number, c: string) => void;

export function drawView(time: ViewTime): HTMLCanvasElement[] {
  const p = palettes[time];
  const dark = time === 'night' || time === 'rain';
  let seed = 23;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = <T,>(list: T[]) => list[Math.floor(random() * list.length)];

  const layer = (draw: (r: Rect, g: CanvasRenderingContext2D) => void) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 200;
    const g = canvas.getContext('2d')!;
    draw((x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }, g);
    return canvas;
  };
  const disc = (r: Rect, cx: number, cy: number, rx: number, ry: number, c: string) => {
    for (let y = -Math.round(ry); y <= ry; y++) {
      const half = rx * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2));
      r(cx - half, cy + y, half * 2, 1, c);
    }
  };
  /** 市松で半分だけ塗る丸(光の輪) */
  const haze = (r: Rect, cx: number, cy: number, radius: number, step: number, c: string) => {
    for (let y = -radius; y <= radius; y++) {
      for (let x = -radius; x <= radius; x++) if (x * x + y * y <= radius * radius && (x + y * 2 + 200) % step === 0) r(cx + x, cy + y, 1, 1, c);
    }
  };
  /** 入道雲。平らな底の上に丸を積み、上側を明るくする。 */
  const cloud = (r: Rect, cx: number, base: number, w: number, h: number) => {
    const puffs = Array.from({ length: 11 }, (_, i) => {
      const t = i / 10 - 0.5;
      const radius = 5 + (1 - Math.abs(t) * 1.6) * h * 0.4 + random() * 3;
      return [cx + t * w, base - radius * 0.5 - (1 - Math.abs(t) * 2) * h * 0.35, Math.max(4, radius)] as const;
    });
    for (const [x, y, s] of puffs) disc(r, x, y + 2, s + 1, s, p.cloud[2]);
    for (const [x, y, s] of puffs) disc(r, x, y, s, s * 0.9, p.cloud[1]);
    for (const [x, y, s] of puffs) disc(r, x - s * 0.15, y - s * 0.3, s * 0.65, s * 0.5, p.cloud[0]);
  };

  const orb = time === 'morning' ? { x: 147, y: 62, r: 15 } : time === 'evening' ? { x: 47, y: 104, r: 21 } : { x: 146, y: 70, r: 22 };

  const sky = layer((r) => {
    for (let y = 0; y < 200; y++) {
      const t = Math.max(0, Math.min(0.999, (y - 20) / 105)) * p.sky.length;
      for (let x = 0; x < 200; x++) {
        const i = Math.floor(t);
        const next = t - i > 0.6 && (x + y) % 2 === 0 ? Math.min(i + 1, p.sky.length - 1) : i;
        r(x, y, 1, 1, p.sky[next]);
      }
    }
    if (dark) {
      // 天の川と、十字にきらめく星
      for (let i = 0; i < 520; i++) {
        const x = random() * 200, y = 105 - x * 0.42 + (random() - 0.5) * (random() * 46);
        r(x, y, 1, 1, random() > 0.85 ? '#e8e0ff' : '#7a72c0');
      }
      for (let i = 0; i < 90; i++) r(random() * 200, random() * 100, 1, 1, random() > 0.7 ? '#fff4d0' : '#a8b0e8');
      for (const [x, y] of [[40, 52], [66, 70], [112, 46], [34, 96], [170, 112], [86, 40]]) {
        r(x - 2, y, 5, 1, '#c8ccff'); r(x, y - 2, 1, 5, '#c8ccff'); r(x, y, 1, 1, '#ffffff');
      }
      for (let i = 0; i < 16; i++) r(52 + i, 44 + i * 0.5, 1, 1, i > 11 ? '#ffffff' : '#9a98d8'); // 流れ星
    }
    haze(r, orb.x, orb.y, orb.r + 13, 7, p.halo);
    haze(r, orb.x, orb.y, orb.r + 6, 3, p.halo);
    disc(r, orb.x, orb.y, orb.r, orb.r, p.orb[0]);
    if (time !== 'evening') {
      for (const [dx, dy, s] of [[-6, -5, 4], [5, 3, 5], [-3, 9, 3], [9, -8, 2]]) disc(r, orb.x + dx * (orb.r / 22), orb.y + dy * (orb.r / 22), s * (orb.r / 22), s * (orb.r / 22), p.orb[1]);
    } else disc(r, orb.x, orb.y + 6, orb.r - 3, orb.r - 7, p.orb[1]);
    if (time === 'morning') { cloud(r, 50, 108, 60, 46); cloud(r, 158, 112, 46, 30); cloud(r, 104, 52, 34, 10); }
    else if (time === 'evening') { cloud(r, 154, 92, 52, 26); cloud(r, 78, 60, 44, 12); cloud(r, 36, 122, 40, 12); }
    else { cloud(r, 40, 118, 54, 22); cloud(r, 164, 96, 30, 9); }
  });

  const sea = layer((r) => {
    // 水平線と海
    for (let y = 116; y < 200; y++) r(0, y, 200, 1, p.sea[(y - 116) / 40 > random() * 0.5 + 0.3 ? 1 : 0]);
    for (let i = 0; i < 190; i++) { const y = 117 + random() * 30; r(random() * 200, y, 1 + random() * (y - 112) * 0.2, 1, random() > 0.6 ? p.glint : p.far); }
    for (let y = 117; y < 160; y += 2) { const w = orb.r * 1.5 - (y - 117) * 0.35 + random() * 7; r(orb.x - w / 2 + (random() - 0.5) * 5, y, w, 1, p.orb[1]); }
    // 浮き島と滝
    const isle = (cx: number, top: number, w: number) => {
      disc(r, cx, top, w / 2, 3, p.isle[0]);
      for (let i = 0; i < w * 0.55; i++) {
        const half = (w / 2) * (1 - i / (w * 0.55)) + random() * 1.5;
        r(cx - half + Math.sin(i * 0.9), top + 1 + i, half * 2, 1, p.isle[1]);
      }
      r(cx - 3, top - 11, 6, 9, p.town[0]); r(cx - 4, top - 13, 8, 2, p.roof[0]); r(cx - 2, top - 16, 4, 3, p.roof[0]); r(cx, top - 19, 1, 3, p.roof[0]);
      if (p.lit) r(cx - 1, top - 8, 2, 3, p.lit);
      for (const [dx, s] of [[-w * 0.3, 3.5], [w * 0.28, 4], [w * 0.15, 2.5]]) disc(r, cx + dx, top - 3, s, s, p.isle[0]);
      for (let i = 0; i < 26; i++) r(cx + w * 0.3 + Math.sin(i * 0.5) * 0.6, top + 2 + i, i > 18 && i % 2 ? 1 : 2, 1, p.glint);
    };
    isle(49, 76, 34);
    disc(r, 28, 92, 5, 2, p.isle[1]);
    // 飛行船
    const [ax, ay] = [150, 98];
    disc(r, ax, ay, 16, 6, p.roof[0]); disc(r, ax - 2, ay - 2, 11, 3, p.rim); r(ax + 14, ay - 7, 3, 14, p.roof[1]);
    r(ax - 6, ay + 8, 12, 4, p.town[1]); r(ax - 6, ay + 6, 1, 2, p.roof[0]); r(ax + 5, ay + 6, 1, 2, p.roof[0]);
    if (p.lit) for (let i = 0; i < 4; i++) r(ax - 4 + i * 3, ay + 9, 1, 1, p.lit);
    // 帆船
    r(62, 136, 14, 2, p.near); r(68, 122, 1, 14, p.near);
    for (let i = 0; i < 12; i++) r(69, 123 + i, Math.ceil(i * 0.7), 1, p.orb[0]);
  });

  /** とがり屋根の家。top は軒の高さ。 */
  const house = (r: Rect, x: number, top: number, w: number, wall: string, roof: string, h: number) => {
    r(x, top, w, h, wall);
    const rise = Math.round(w * 0.6);
    for (let i = 0; i <= rise; i++) {
      const half = (w / 2 + 2) * (1 - i / rise);
      r(x + w / 2 - half, top - i, half * 2, 1, roof);
      r(x + w / 2 - half, top - i, 1.5, 1, p.rim);
    }
    for (let y = top + 3; y < top + h - 4; y += 8) {
      for (let wx = x + 2; wx < x + w - 3; wx += 5) if (random() > 0.35) r(wx, y, 2, 3, p.lit && random() > 0.25 ? p.lit : p.near);
    }
  };

  const town = layer((r) => {
    // 右の丘と天文台
    for (let x = 108; x < 200; x++) { const y = 150 - 38 * Math.sin(Math.min(1, (x - 108) / 58) * Math.PI / 2); r(x, y, 1, 200 - y, p.far); }
    r(152, 98, 20, 16, p.town[0]); disc(r, 162, 98, 10, 10, p.roof[1]); r(152, 98, 20, 10, p.town[0]); r(151, 97, 22, 2, p.roof[1]);
    r(162, 86, 2, 11, p.near); r(164, 86, 6, 2, p.rim);
    if (p.lit) for (const x of [155, 161, 167]) r(x, 102, 3, 5, p.lit);
    for (const [x, y] of [[118, 138], [130, 128], [143, 120], [166, 118], [178, 126], [136, 142], [154, 134], [172, 142], [120, 152], [150, 150]]) house(r, x, y, 12, pick(p.town), pick(p.roof), 22);
    // 左の入り江: 石の水道橋と塔
    r(0, 128, 74, 5, p.far);
    for (let x = 2; x < 74; x += 13) { r(x, 133, 5, 24, p.far); disc(r, x + 9, 133, 4, 3, p.far); }
    r(30, 100, 12, 56, p.town[1]); for (let i = 0; i < 14; i++) r(29 + i * 0.5, 100 - i, 14 - i, 1, p.roof[0]); r(36, 82, 1, 5, p.rim);
    disc(r, 36, 110, 4, 4, p.lit ?? p.orb[0]); r(36, 107, 1, 4, p.near); r(36, 110, 3, 1, p.near);
    for (let x = -4; x < 70; x += 13 + random() * 5) house(r, x, 150 + random() * 8, 12, pick(p.town), pick(p.roof), 40);
  });

  const street = layer((r) => {
    for (const [x, y, w] of [[10, 172, 22], [34, 180, 18], [58, 174, 20], [118, 178, 22], [146, 170, 20], [170, 176, 24]]) house(r, x, y, w, p.near, pick(p.roof), 40);
    r(0, 192, 200, 8, p.near);
    // 屋根の間に渡した提灯
    for (const [x0, x1, y] of [[20, 80, 158], [118, 184, 156]]) {
      for (let x = x0; x <= x1; x++) {
        const sag = y + 7 * Math.sin((Math.PI * (x - x0)) / (x1 - x0));
        r(x, sag, 1, 1, p.near);
        if ((x - x0) % 12 === 6) { disc(r, x, sag + 4, 2.5, 3, p.lit ?? '#e4705c'); r(x - 1, sag + 1, 3, 1, p.near); }
      }
    }
  });

  return [sky, sea, town, street];
}
