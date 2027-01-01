// 窓の景色の候補。どれも view.ts と同じく、奥から4枚を返す(座標は200x200。客が中央に座る)。
import { drawView, palettes, type ViewTime } from './view';

export const sceneries = {
  town: '港町', hills: '風車の丘', clouds: '雲の上', cape: '岬の海', lane: '坂の商店街', sakura: '桜の川辺',
} as const;
export type SceneryId = keyof typeof sceneries;

const greens: Record<ViewTime, [string, string, string, string]> = {
  morning: ['#b0d878', '#80bc64', '#509854', '#34744c'],
  evening: ['#d89460', '#a86468', '#74446c', '#4c2c58'],
  night: ['#3c5c88', '#2c4674', '#1e325c', '#122046'],
  rain: ['#3a5068', '#2c3e58', '#203048', '#152238'],
};

type G = CanvasRenderingContext2D;

function layer(draw: (g: G) => void, scale = 1): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 200 * scale;
  const g = canvas.getContext('2d')!;
  g.scale(scale, scale);
  draw(g);
  return canvas;
}

function tools(g: G, seed: number) {
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const r = (x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const disc = (cx: number, cy: number, rx: number, ry: number, c: string) => {
    for (let y = -Math.round(ry); y <= ry; y++) {
      const half = rx * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2));
      r(cx - half, cy + y, half * 2, 1, c);
    }
  };
  /** 稜線から下を塗る */
  const ridge = (f: (x: number) => number, c: string) => { for (let x = 0; x < 200; x++) r(x, f(x), 1, 200 - f(x), c); };
  const poly = (c: string, ...p: number[]) => {
    g.fillStyle = c; g.beginPath(); g.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.fill();
  };
  return { random, r, disc, ridge, poly };
}

/** ドット絵の空。帯の境目は市松でなじませ、夜は星を置く。 */
function pixelSky(time: ViewTime, top: number, height: number): HTMLCanvasElement {
  const p = palettes[time];
  return layer((g) => {
    const { r, random } = tools(g, 5);
    for (let y = 0; y < 200; y++) {
      const t = Math.max(0, Math.min(0.999, (y - top) / height)) * p.sky.length;
      for (let x = 0; x < 200; x++) {
        const i = Math.floor(t);
        r(x, y, 1, 1, p.sky[t - i > 0.6 && (x + y) % 2 === 0 ? Math.min(i + 1, p.sky.length - 1) : i]);
      }
    }
    if (time === 'night') for (let i = 0; i < 170; i++) r(random() * 200, random() * 120, 1, 1, random() > 0.75 ? '#fff4d0' : '#9aa0dc');
  });
}

function hills(time: ViewTime): HTMLCanvasElement[] {
  const p = palettes[time];
  const [light, mid, deep, dark] = greens[time];
  const sky = pixelSky(time, 0, 120);
  const far = layer((g) => {
    const { disc, ridge, r } = tools(g, 9);
    disc(146, 44, time === 'evening' ? 14 : 11, time === 'evening' ? 14 : 11, p.orb[0]);
    for (const [x, y, s] of [[34, 62, 13], [48, 54, 17], [66, 64, 12], [140, 78, 11], [158, 72, 15], [174, 80, 10]]) { disc(x, y + 2, s, s * 0.75, p.cloud[2]); disc(x, y, s - 1, s * 0.7, p.cloud[1]); disc(x - 3, y - 3, s * 0.6, s * 0.4, p.cloud[0]); }
    ridge((x) => 106 - 24 * Math.max(0, 1 - Math.abs(x - 58) / 52) - 30 * Math.max(0, 1 - Math.abs(x - 150) / 60), p.far);
    for (let i = 0; i < 9; i++) r(150 - i, 77 + i, i * 2 + 1, 1, p.cloud[0]);
  });
  const middle = layer((g) => {
    const { ridge, r, disc, poly, random } = tools(g, 13);
    ridge((x) => 112 + Math.sin(x / 27 + 1) * 10, mid);
    const windmill = (x: number, y: number, s: number) => {
      poly(p.town[0], x - 5 * s, y + 20 * s, x - 3 * s, y, x + 3 * s, y, x + 5 * s, y + 20 * s);
      poly(p.roof[0], x - 4 * s, y + 1, x, y - 6 * s, x + 4 * s, y + 1);
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2 + 0.5;
        for (let i = 0; i < 17 * s; i++) r(x + Math.cos(a) * i, y + Math.sin(a) * i, 1, 1, p.near);
        for (let i = 6 * s; i < 17 * s; i += 1) for (let j = 1; j < 4 * s; j++) r(x + Math.cos(a) * i - Math.sin(a) * j, y + Math.sin(a) * i + Math.cos(a) * j, 1, 1, p.cloud[0]);
      }
    };
    windmill(52, 86, 1.15); windmill(160, 100, 0.85); windmill(134, 108, 0.5);
    for (let i = 0; i < 40; i++) disc(random() * 200, 124 + random() * 20, 2 + random() * 2, 3, deep);
  });
  const near = layer((g) => {
    const { ridge, r, disc, random, poly } = tools(g, 17);
    ridge((x) => 146 - Math.sin(x / 40) * 12, light);
    for (let i = 0; i < 70; i++) { const t = i / 70; r(104 + Math.sin(t * 5) * 22 * t - t * 10, 136 + t * 50, 2 + t * 12, 2, p.town[1]); }
    for (const [x, y] of [[38, 150], [152, 146], [172, 156]]) {
      r(x, y, 16, 12, p.town[0]); poly(p.roof[0], x - 3, y + 1, x + 8, y - 9, x + 19, y + 1);
      r(x + 3, y + 4, 3, 4, p.lit ?? p.near); r(x + 10, y + 4, 3, 4, p.lit ?? p.near);
    }
    for (const [x, y, s] of [[26, 140, 11], [66, 164, 8], [184, 134, 12], [132, 170, 9]]) { r(x - 1, y, 3, s + 5, p.near); disc(x, y - 2, s, s, dark); disc(x - 2, y - 5, s * 0.65, s * 0.6, deep); }
    for (let i = 0; i < 130; i++) r(random() * 200, 160 + random() * 38, 2, 2, [p.cloud[0], p.lit ?? '#f4d45c', '#e8707c'][i % 3]);
  });
  return [sky, far, middle, near];
}

function clouds(time: ViewTime): HTMLCanvasElement[] {
  const p = palettes[time];
  const [light, mid] = greens[time];
  const sky = pixelSky(time, 0, 170);
  const far = layer((g) => {
    const { disc, r } = tools(g, 31);
    disc(150, 50, 17, 17, p.orb[0]); disc(145, 46, 4, 4, p.orb[1]);
    // 空を泳ぐくじら
    disc(58, 48, 24, 10, p.far); disc(54, 52, 20, 6, p.cloud[2]);
    for (let i = 0; i < 16; i++) r(78 + i, 46 - i * 0.6, 2, Math.max(2, 9 - i * 0.6), p.far);
    disc(97, 34, 7, 2.5, p.far); disc(92, 38, 3, 6, p.far);
    for (let i = 0; i < 9; i++) r(52 + i, 56 + i, 8 - i * 0.7, 2, p.far);
    r(42, 45, 2, 2, p.orb[0]);
    for (const [x, y] of [[38, 24], [40, 30], [36, 28]]) r(x, y, 1, 4, p.cloud[0]);
  });
  const island = layer((g) => {
    const { disc, r, random, poly } = tools(g, 37);
    const isle = (cx: number, top: number, w: number) => {
      poly(p.roof[2], cx - w / 2, top, cx + w / 2, top, cx + w * 0.12, top + w * 0.7, cx - w * 0.08, top + w * 0.55);
      disc(cx, top, w / 2, 4, light);
      for (let i = 0; i < 4; i++) {
        const x = cx - w / 2 + 5 + i * (w - 16) / 3, h = 9 + random() * 10;
        r(x, top - h, 7, h, p.town[i % 3]); poly(p.roof[i % 2], x - 2, top - h, x + 3.5, top - h - 8, x + 9, top - h);
        r(x + 2, top - h + 3, 2, 3, p.lit ?? p.near);
      }
      for (const dx of [-w * 0.42, w * 0.4]) disc(cx + dx, top - 5, 4, 5, mid);
      for (let i = 0; i < 40; i++) r(cx + w * 0.22 + Math.sin(i * 0.4), top + 3 + i, i > 28 && i % 2 ? 1 : 2, 1, p.glint);
    };
    isle(52, 118, 46); isle(156, 100, 54);
    for (let x = 76; x < 128; x++) r(x, 116 - (x - 76) * 0.34 + Math.sin(((x - 76) / 52) * Math.PI) * 7, 1, 2, p.near);
  });
  const sea = layer((g) => {
    const { disc, r, random } = tools(g, 41);
    r(0, 160, 200, 40, p.cloud[1]);
    for (const [y, c] of [[150, p.cloud[2]], [160, p.cloud[1]], [172, p.cloud[0]]] as const) {
      for (let x = -5; x < 210; x += 11 + random() * 8) disc(x, y + random() * 7, 9 + random() * 9, 7 + random() * 6, c);
    }
    disc(30, 146, 8, 10, p.cloud[0]); disc(176, 150, 10, 12, p.cloud[0]);
  });
  return [sky, far, island, sea];
}

/** なめらかな空。ドット絵ではなく、筆でぼかしたように描く。 */
function softSky(time: ViewTime, horizon: number): HTMLCanvasElement {
  const p = palettes[time];
  return layer((g) => {
    const grad = g.createLinearGradient(0, 0, 0, horizon);
    p.sky.forEach((c, i) => grad.addColorStop(i / (p.sky.length - 1), c));
    g.fillStyle = grad; g.fillRect(0, 0, 200, 200);
    const { random } = tools(g, 43);
    if (time === 'night') for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,248,224,${0.3 + random() * 0.7})`; g.beginPath(); g.arc(random() * 200, random() * horizon * 0.8, random() * 0.7 + 0.2, 0, 7); g.fill(); }
  }, 3);
}

/** 柔らかい光の玉。雲や花や光の輪に使う。 */
function puff(g: G, x: number, y: number, rx: number, ry: number, color: string, alpha: number): void {
  g.save();
  g.translate(x, y); g.scale(rx, ry);
  const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  grad.addColorStop(0, color); grad.addColorStop(0.55, color); grad.addColorStop(1, color + '00');
  g.globalAlpha = alpha; g.fillStyle = grad;
  g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill();
  g.restore();
}

function cape(time: ViewTime): HTMLCanvasElement[] {
  const p = palettes[time];
  const [light, mid, deep] = greens[time];
  const sky = softSky(time, 120);
  const heaven = layer((g) => {
    const { random } = tools(g, 47);
    const [x, y] = time === 'evening' ? [60, 104] : [142, 52];
    puff(g, x, y, 46, 40, p.halo, 0.75);
    puff(g, x, y, 13, 13, p.orb[0], 1); puff(g, x, y, 11, 11, p.orb[0], 1);
    for (const [cx, cy, w, h] of [[52, 70, 44, 11], [150, 88, 52, 13], [96, 34, 40, 6], [40, 108, 40, 5]]) {
      for (let i = 0; i < 26; i++) puff(g, cx + (random() - 0.5) * w, cy + (random() - 0.5) * h + 4, 8 + random() * 9, 4 + random() * 5, p.cloud[2], 0.35);
      for (let i = 0; i < 20; i++) puff(g, cx + (random() - 0.5) * w * 0.85, cy + (random() - 0.6) * h, 5 + random() * 8, 3 + random() * 4, p.cloud[0], 0.5);
    }
  }, 3);
  const water = layer((g) => {
    const { random } = tools(g, 53);
    const grad = g.createLinearGradient(0, 118, 0, 185);
    grad.addColorStop(0, p.sea[0]); grad.addColorStop(1, p.sea[1]);
    g.fillStyle = grad; g.fillRect(0, 118, 200, 82);
    const sun = time === 'evening' ? 60 : 142;
    for (let i = 0; i < 230; i++) {
      const y = 119 + random() ** 1.6 * 66, near = random() > 0.55;
      g.globalAlpha = 0.25 + random() * 0.6; g.fillStyle = near ? p.glint : p.far;
      g.beginPath(); g.ellipse(near ? sun + (random() - 0.5) * (14 + (y - 118)) : random() * 200, y, 1 + (y - 112) * 0.09, 0.6, 0, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    // 帆船
    g.fillStyle = p.near; g.beginPath(); g.moveTo(44, 138); g.quadraticCurveTo(54, 147, 68, 137); g.fill();
    g.fillStyle = p.cloud[0]; g.beginPath(); g.moveTo(56, 137); g.lineTo(56, 112); g.quadraticCurveTo(70, 128, 57, 136); g.fill();
    g.beginPath(); g.moveTo(54, 137); g.lineTo(54, 118); g.lineTo(45, 136); g.fill();
  }, 3);
  const cliff = layer((g) => {
    const shape = (c: string, ...q: number[]) => {
      g.fillStyle = c; g.beginPath(); g.moveTo(q[0], q[1]);
      for (let i = 2; i < q.length; i += 4) g.quadraticCurveTo(q[i], q[i + 1], q[i + 2], q[i + 3]);
      g.fill();
    };
    shape(deep, 112, 200, 122, 160, 136, 142, 160, 124, 200, 130, 200, 170, 200, 200);
    shape(mid, 132, 148, 150, 128, 166, 126, 190, 126, 200, 134, 170, 138, 132, 148);
    if (p.lit) puff(g, 160, 74, 20, 14, p.lit, 0.55);
    shape(p.town[0], 152, 128, 155, 104, 156, 80, 160, 80, 164, 80, 165, 104, 168, 128);
    g.fillStyle = p.roof[0]; g.fillRect(155, 94, 10, 7);
    g.fillStyle = p.lit ?? p.glint; g.fillRect(156, 72, 8, 8);
    shape(p.roof[0], 153, 73, 160, 58, 167, 73, 160, 75, 153, 73);
    shape(light, 0, 200, 4, 158, 24, 166, 48, 172, 58, 200, 30, 200, 0, 200);
    const { random } = tools(g, 59);
    for (let i = 0; i < 90; i++) puff(g, random() * 46, 176 + random() * 22, 1.4, 1.4, i % 2 ? p.cloud[0] : '#f08890', 0.9);
  }, 3);
  return [sky, heaven, water, cliff];
}

function lane(time: ViewTime): HTMLCanvasElement[] {
  const p = palettes[time];
  const [, mid, deep] = greens[time];
  const sky = pixelSky(time, 0, 100);
  const far = layer((g) => {
    const { disc, r, ridge, random } = tools(g, 61);
    disc(100, 40, 13, 13, p.orb[0]);
    for (const [x, y, s] of [[62, 54, 11], [76, 50, 14], [132, 66, 10]]) { disc(x, y, s, s * 0.6, p.cloud[1]); disc(x - 2, y - 2, s * 0.6, s * 0.35, p.cloud[0]); }
    ridge((x) => 82 + Math.abs(x - 100) * -0.06 + Math.sin(x / 11) * 2, p.far);
    for (let i = 0; i < 60; i++) { const x = 55 + random() * 90, y = 86 + random() * 26; r(x, y, 7, 6, p.town[i % 3]); r(x - 1, y - 2, 9, 3, p.roof[i % 3]); if (p.lit && i % 2) r(x + 2, y + 2, 2, 2, p.lit); }
  });
  const stairs = layer((g) => {
    const { r, poly, disc } = tools(g, 67);
    for (let i = 0; i < 20; i++) {
      const y = 112 + i * i * 0.23, half = 14 + i * 3.4;
      r(100 - half, y, half * 2, 30, i % 2 ? p.far : p.town[1]); r(100 - half, y, half * 2, 1, p.rim);
    }
    // 坂の上の鳥居のような門
    r(84, 92, 3, 22, p.roof[0]); r(113, 92, 3, 22, p.roof[0]); r(78, 90, 44, 4, p.roof[0]); r(82, 98, 36, 2, p.roof[0]);
    for (const [x, y] of [[74, 116], [127, 118]]) { r(x - 1, y, 3, 14, p.near); disc(x, y - 3, 7, 8, deep); disc(x - 2, y - 5, 4, 4, mid); }
    poly(p.far, 0, 100, 62, 112, 62, 200, 0, 200);
  });
  const shops = layer((g) => {
    const { r, poly, disc, random } = tools(g, 71);
    const shop = (x: number, w: number, top: number, wall: string, roof: string, noren: string) => {
      r(x, top, w, 200 - top, wall);
      poly(roof, x - 7, top + 4, x + 2, top - 10, x + w - 2, top - 10, x + w + 7, top + 4);
      for (let tx = x; tx < x + w; tx += 5) r(tx, top - 8, 1, 11, p.near);
      for (let wx = x + 5; wx < x + w - 10; wx += 14) { r(wx - 1, top + 11, 11, 15, p.near); r(wx, top + 12, 9, 13, p.lit ?? p.cloud[1]); r(wx + 4, top + 12, 1, 13, p.near); }
      poly(roof, x - 4, top + 40, x + 2, top + 32, x + w - 2, top + 32, x + w + 4, top + 40);
      r(x + 3, top + 40, w - 6, 40, p.lit ?? p.near);
      for (let i = 0; i < (w - 8) / 7; i++) r(x + 4 + i * 7, top + 40, 6, 11 + random() * 2, noren);
    };
    shop(-4, 56, 92, p.town[0], p.roof[0], '#a84438');
    shop(150, 56, 84, p.town[2], p.roof[1], '#33607c');
    for (const [y, sag] of [[60, 14], [84, 10]]) {
      for (let x = 50; x <= 150; x++) {
        const yy = y + sag * Math.sin((Math.PI * (x - 50)) / 100);
        r(x, yy, 1, 1, p.near);
        if (x % 13 === 0) { disc(x, yy + 5, 3.5, 4, p.lit ?? '#e86a50'); r(x - 2, yy + 1, 5, 1, p.near); r(x - 2, yy + 9, 5, 1, p.near); }
      }
    }
  });
  return [sky, far, stairs, shops];
}

function sakura(time: ViewTime): HTMLCanvasElement[] {
  const p = palettes[time];
  const [light, mid, deep] = greens[time];
  const dim = time === 'night' || time === 'rain';
  const bloom = time === 'evening' ? ['#c45c84', '#f090a0', '#ffc8c0'] : dim ? ['#5c4c8c', '#9478b4', '#d0b4dc'] : ['#e08ca8', '#f8b4c8', '#ffe4ec'];
  const sky = softSky(time, 125);
  const far = layer((g) => {
    const { random } = tools(g, 73);
    puff(g, 136, 46, 34, 30, p.halo, 0.6); puff(g, 136, 46, 12, 12, p.orb[0], 1);
    const mountain = (c: string, x: number, top: number, w: number) => {
      g.fillStyle = c; g.beginPath(); g.moveTo(x - w, 130); g.quadraticCurveTo(x - w * 0.35, 110, x, top); g.quadraticCurveTo(x + w * 0.35, 110, x + w, 130); g.fill();
    };
    mountain(p.far, 78, 62, 90);
    g.fillStyle = p.cloud[0]; g.beginPath(); g.moveTo(78, 62); g.quadraticCurveTo(70, 76, 62, 86); g.lineTo(70, 82); g.lineTo(76, 90); g.lineTo(83, 81); g.lineTo(94, 85); g.quadraticCurveTo(85, 74, 78, 62); g.fill();
    for (let i = 0; i < 34; i++) puff(g, random() * 200, 110 + random() * 12, 20, 4, p.cloud[0], 0.25);
  }, 3);
  const river = layer((g) => {
    const { random } = tools(g, 79);
    g.fillStyle = mid; g.fillRect(0, 124, 200, 76);
    const grad = g.createLinearGradient(0, 124, 0, 190);
    grad.addColorStop(0, p.sea[0]); grad.addColorStop(1, p.sea[1]);
    g.fillStyle = grad; g.beginPath(); g.moveTo(92, 124); g.bezierCurveTo(130, 140, 50, 158, 36, 200); g.lineTo(166, 200); g.bezierCurveTo(150, 160, 156, 140, 108, 124); g.fill();
    for (let i = 0; i < 90; i++) puff(g, 70 + random() * 70, 138 + random() * 55, 3 + random() * 3, 0.8, i % 3 ? p.glint : bloom[1], 0.8);
    // 朱塗りの太鼓橋
    g.strokeStyle = dim ? '#8a3c58' : '#c84c3c'; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(56, 154); g.quadraticCurveTo(102, 124, 150, 154); g.stroke();
    g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(56, 144); g.quadraticCurveTo(102, 114, 150, 144); g.stroke();
    for (let i = 0; i <= 8; i++) { const t = i / 8, x = 56 + t * 94, y = 154 - 60 * t * (1 - t); g.fillStyle = g.strokeStyle; g.fillRect(x - 1, y - 12, 2, 12); }
    for (const x of [34, 172]) for (let i = 0; i < 26; i++) puff(g, x + (random() - 0.5) * 36, 136 + (random() - 0.5) * 16, 9, 8, bloom[i % 2], 0.8);
  }, 3);
  const tree = layer((g) => {
    const { random } = tools(g, 83);
    g.strokeStyle = p.near; g.lineCap = 'round';
    const branch = (w: number, ...q: number[]) => { g.lineWidth = w; g.beginPath(); g.moveTo(q[0], q[1]); g.bezierCurveTo(q[2], q[3], q[4], q[5], q[6], q[7]); g.stroke(); };
    branch(10, 24, 200, 40, 130, 22, 80, 42, 40); branch(5, 34, 96, 56, 74, 70, 40, 92, 30); branch(4, 200, 40, 172, 44, 156, 66, 138, 62);
    for (const [cx, cy, w, h, n] of [[46, 34, 54, 30, 90], [86, 22, 30, 18, 30], [36, 76, 24, 24, 30], [168, 40, 48, 30, 70], [142, 60, 22, 14, 20]]) {
      for (let i = 0; i < n; i++) puff(g, cx + (random() - 0.5) * w, cy + (random() - 0.5) * h, 4 + random() * 4, 3 + random() * 4, bloom[Math.min(2, Math.floor(random() * 2 + (i > n * 0.6 ? 1 : 0)))], 0.92);
    }
    g.fillStyle = deep; g.fillRect(0, 190, 200, 10);
    for (let i = 0; i < 40; i++) puff(g, random() * 200, 190, 6, 5, i % 2 ? deep : light, 0.9);
  }, 3);
  return [sky, far, river, tree];
}

export function drawScenery(id: SceneryId, time: ViewTime): HTMLCanvasElement[] {
  return { town: drawView, hills, clouds, cape, lane, sakura }[id](time);
}
