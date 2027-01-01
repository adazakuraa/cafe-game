// 窓の外の景色(港町)。奥から 空 / 海と山 / 対岸の町 / 向かいの通り の4枚。
// 座標は壁の上の位置に対応し、横200 x 縦200ドット。窓は列25〜175、行40〜178が素通し。
export type ViewTime = 'morning' | 'evening' | 'night';

type Palette = {
  sky: string[]; cloud: string; cloudShade: string; hill: string; sea: string; glint: string;
  far: string[]; roof: string[]; wall: string[]; trim: string; glass: string; lit: string | null; road: string;
};

const palettes: Record<ViewTime, Palette> = {
  morning: {
    sky: ['#6fa8cf', '#86bbd8', '#a6cfe0', '#c8e0e2', '#ecead6', '#f8e8c4'], cloud: '#fbf7ea', cloudShade: '#c9d9e2',
    hill: '#7c9ca6', sea: '#6e9db4', glint: '#e8f4f4', far: ['#a9a89c', '#b9ab98', '#98a2a0'], roof: ['#55646c', '#8a5a4a', '#4f5c60'],
    wall: ['#d8cbb0', '#c7b093', '#b9b7a6'], trim: '#5e4636', glass: '#7f9aa4', lit: null, road: '#b3a894',
  },
  evening: {
    sky: ['#4a3f74', '#7a4c80', '#b35c74', '#e07a5c', '#f3a354', '#fbcf74'], cloud: '#f6a86a', cloudShade: '#a8567a',
    hill: '#5c3e62', sea: '#8a5470', glint: '#ffd28a', far: ['#7a4a5a', '#8a5654', '#6a4460'], roof: ['#3a2a44', '#5a2f36', '#33283e'],
    wall: ['#a8705c', '#8f5a50', '#7e5a60'], trim: '#3a2228', glass: '#4a3048', lit: '#ffd070', road: '#6a4650',
  },
  night: {
    sky: ['#070b1c', '#0b1128', '#111a36', '#182444', '#203052', '#2a3c5e'], cloud: '#2b3556', cloudShade: '#1c2442',
    hill: '#121a30', sea: '#17233f', glint: '#6f86b4', far: ['#1b2238', '#202640', '#181f34'], roof: ['#0c1020', '#141628', '#0f1424'],
    wall: ['#2a2c40', '#252a3e', '#2e2a3a'], trim: '#121420', glass: '#131a2e', lit: '#ffca68', road: '#1a1e30',
  },
};

export function drawView(time: ViewTime): HTMLCanvasElement[] {
  const p = palettes[time];
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = <T,>(list: T[]) => list[Math.floor(random() * list.length)];

  const layer = (draw: (r: (x: number, y: number, w: number, h: number, c: string) => void) => void) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 200;
    const g = canvas.getContext('2d')!;
    draw((x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); });
    return canvas;
  };

  const sky = layer((r) => {
    // 帯の境目は市松模様でなじませる
    for (let y = 0; y < 200; y++) {
      const t = Math.max(0, Math.min(0.999, (y - 30) / 80)) * p.sky.length;
      for (let x = 0; x < 200; x++) {
        const i = Math.floor(t);
        const next = t - i > 0.65 && (x + y) % 2 === 0 ? Math.min(i + 1, p.sky.length - 1) : i;
        r(x, y, 1, 1, p.sky[next]);
      }
    }
    if (time === 'night') {
      for (let i = 0; i < 70; i++) r(random() * 200, random() * 70, 1, 1, random() > 0.8 ? '#fff4d0' : '#8fa0c8');
    }
    const cloud = (cx: number, cy: number, w: number) => {
      for (let i = 0; i < 9; i++) {
        const x = cx + (random() - 0.5) * w, rx = 6 + random() * 9, ry = 2 + random() * 3.5;
        for (let y = -Math.ceil(ry); y <= ry; y++) {
          const half = rx * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2));
          r(x - half, cy + y, half * 2, 1, y > 0 ? p.cloudShade : p.cloud);
        }
      }
    };
    cloud(48, 54, 34); cloud(150, 47, 40); cloud(100, 74, 60);
    const [sx, sy] = time === 'morning' ? [52, 68] : time === 'evening' ? [148, 80] : [150, 58];
    for (let y = -6; y <= 6; y++) {
      const half = Math.sqrt(36 - y * y);
      r(sx - half, sy + y, half * 2, 1, time === 'night' ? '#e6ecf8' : '#fff1c0');
    }
    if (time === 'night') r(sx - 1, sy - 3, 5, 6, '#c2cce0');
  });

  const sea = layer((r) => {
    for (let x = 0; x < 200; x++) {
      const ridge = 86 + Math.sin(x / 23) * 6 + Math.sin(x / 7.3) * 1.6 + (x > 90 ? (x - 90) * 0.09 : 0);
      r(x, ridge, 1, 100 - ridge, p.hill);
    }
    r(0, 98, 200, 102, p.sea);
    for (let i = 0; i < 260; i++) {
      const y = 99 + random() * 24;
      r(random() * 200, y, 1 + random() * (y - 96) * 0.25, 1, random() > 0.5 ? p.glint : p.hill);
    }
    // 岬の灯台と帆船
    r(34, 88, 4, 12, '#d8d4c8'); r(33, 86, 6, 2, p.trim); r(34, 83, 4, 3, p.lit ?? p.glass); r(34, 82, 4, 1, p.trim); r(26, 99, 20, 2, p.hill);
    r(146, 106, 14, 2, p.trim); r(152, 92, 1, 14, p.trim);
    for (let i = 0; i < 11; i++) r(153, 93 + i, Math.ceil(i * 0.7), 1, '#d9d2c2');
    if (p.lit) { r(153, 108, 1, 5, p.lit); r(36, 101, 1, 7, p.lit); }
  });

  type Rect = (x: number, y: number, w: number, h: number, c: string) => void;
  /** 瓦屋根の家。top は軒の高さ。 */
  const house = (r: Rect, x: number, top: number, w: number, wall: string, roof: string, floor: number, detail: boolean) => {
    r(x, top, w, 200 - top, wall);
    r(x + w - 2, top, 2, 200 - top, p.trim);
    const rise = detail ? 11 : 6;
    for (let i = 0; i < rise; i++) {
      r(x - 3 + i * 0.9, top - i, w + 6 - i * 1.8, 1, roof);
      if (i % 3 === 0) r(x - 3 + i * 0.9, top - i, w + 6 - i * 1.8, 1, p.trim);
    }
    if (detail) for (let tx = x; tx < x + w; tx += 4) r(tx, top - rise + 2, 1, rise - 1, p.trim);
    r(x - 3, top, w + 6, 2, p.trim);
    const [ww, wh] = detail ? [8, 11] : [3, 4];
    for (let y = top + (detail ? 7 : 4); y < 196; y += floor) {
      for (let wx = x + 4; wx < x + w - ww - 2; wx += ww + (detail ? 6 : 3)) {
        const on = p.lit && random() > 0.45;
        r(wx - 1, y - 1, ww + 2, wh + 2, p.trim);
        r(wx, y, ww, wh, on ? p.lit! : p.glass);
        if (detail) { r(wx + ww / 2, y, 1, wh, p.trim); r(wx, y + 5, ww, 1, p.trim); r(wx - 2, y + wh + 1, ww + 4, 2, roof); }
      }
    }
  };

  const town = layer((r) => {
    for (let x = -6; x < 200; x += 15 + random() * 6) house(r, x, 122 + random() * 12, 16 + random() * 8, pick(p.far), pick(p.roof), 11, false);
    // 時計塔(右)と寺の屋根(左)
    r(150, 78, 14, 60, p.far[1]); r(161, 78, 3, 60, p.trim);
    for (let i = 0; i < 10; i++) r(147 + i, 78 - i, 20 - i * 2, 1, p.roof[1]);
    r(156, 63, 1, 6, p.trim);
    for (let y = -4; y <= 4; y++) { const h = Math.sqrt(18 - y * y); r(157 - h, 88 + y, h * 2, 1, p.lit ?? '#eee6d0'); }
    r(157, 85, 1, 4, p.trim); r(157, 88, 3, 1, p.trim);
    for (const [y, w] of [[104, 34], [116, 44]]) {
      for (let i = 0; i < 7; i++) r(46 - w / 2 + i * 1.6, y - i, w - i * 3.2, 1, p.roof[0]);
      r(46 - w / 2 - 2, y - 1, 4, 1, p.roof[0]); r(46 + w / 2 - 2, y - 1, 4, 1, p.roof[0]);
      r(46 - w / 2 + 7, y + 1, w - 14, 7, p.far[0]);
    }
    for (let x = 4; x < 200; x += 18 + random() * 8) house(r, x, 138 + random() * 10, 20, pick(p.far), pick(p.roof), 12, false);
  });

  const street = layer((r) => {
    house(r, -4, 128, 52, p.wall[0], p.roof[0], 22, true);
    house(r, 52, 142, 44, p.wall[2], p.roof[2], 22, true);
    house(r, 100, 146, 40, p.wall[1], p.roof[0], 22, true);
    house(r, 146, 124, 58, p.wall[1], p.roof[1], 22, true);
    // のれんと看板
    for (const [x, c] of [[26, '#8c3a30'], [152, '#2f4f60']] as const) {
      r(x - 1, 157, 24, 2, p.trim);
      for (let i = 0; i < 4; i++) r(x + i * 6, 159, 5, 10, time === 'night' ? '#3a2430' : c);
    }
    r(146, 137, 6, 22, p.trim); r(147, 138, 4, 20, p.lit ?? '#e4d8b8');
    for (const y of [141, 146, 151]) r(148, y, 2, 3, p.trim);
    // 電柱と電線
    r(62, 62, 3, 138, p.trim); r(54, 66, 19, 2, p.trim); r(56, 74, 15, 2, p.trim);
    for (const [y, sag] of [[66, 7], [74, 5]]) {
      for (let x = 0; x < 200; x++) r(x, y + sag * Math.sin((Math.PI * (x < 63 ? x / 63 : (x - 63) / 137))), 1, 1, p.trim);
    }
    // ガス灯
    r(140, 132, 2, 68, p.trim); r(136, 124, 10, 2, p.trim); r(138, 126, 6, 7, p.lit ?? p.glass); r(139, 122, 4, 2, p.trim);
    r(0, 184, 200, 16, p.road);
    if (time === 'night') {
      // 雨の通りを行く傘の人
      for (let i = 0; i < 6; i++) r(40 - i * 2, 163 + i, i * 4 + 2, 1, '#7a3a44');
      r(40, 169, 1, 6, p.trim); r(37, 172, 8, 12, '#0d0f1a');
      r(36, 186, 1, 10, p.lit!); r(138, 186, 5, 12, p.lit!);
    }
  });

  return [sky, sea, town, street];
}
