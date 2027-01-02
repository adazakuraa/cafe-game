// 人物の絵で共通に使う色と、顔・頭・手。
import { Pixels, ellipse, poly, union, type Ramp } from './pixel';

export type Expr = 'normal' | 'smile' | 'surprise';

export const SKIN: Ramp = ['#a86a58', '#dba184', '#f2c3a2'];
export const SKIN_OLD: Ramp = ['#8f5a4c', '#c98f74', '#e2ad8e'];
export const GOLD: Ramp = ['#8a5f24', '#c8963f', '#f0cd76'];
export const INK = '#2a1a1c';

/**
 * 顔の形。誰とも同じにならないように、一人ずつ指定する。
 * eye: [形, 幅, 左右の離れ, 目尻の上がり, 高さの位置]
 * brow: [長さ, 傾き(正で怒り眉), 反り, 太さ, 目からの離れ]
 * nose: [形, 長さ]　mouth: [幅, 口角(正で上がる), 厚み]
 */
export type Face = {
  eye: ['open' | 'dot' | 'line' | 'lidded' | 'lash' | 'round' | 'sharp' | 'droop', number, number, number, number];
  brow: [number, number, number, number, number];
  nose: ['line' | 'hook' | 'button' | 'wide' | 'bridge' | 'point' | 'flat' | 'ball', number];
  mouth: [number, number, number];
};

export function face(p: Pixels, expr: Expr, skin: Ramp, browColor: string, lip: string, f: Face): void {
  const up = expr === 'surprise' ? -2 : expr === 'smile' ? -1 : 0;
  const [style, w, gap, slant, ey] = f.eye;
  const [len, tilt, arch, thick, lift] = f.brow;
  for (const side of [-1, 1]) {
    const inner = 48 + side * (3 + gap); // 目頭
    const at = (i: number, j: number, color: string) => p.dot(inner + side * i - (side < 0 ? 1 : 0), 33 + ey + j, color);
    const lineY = (i: number) => -Math.round((slant * i) / Math.max(w - 1, 1));
    // 眉
    for (let i = 0; i < len; i++) {
      const t = len > 1 ? i / (len - 1) : 0;
      const y = Math.round(-lift + tilt * (0.5 - t) - arch * Math.sin(t * Math.PI)) + up;
      for (let k = 0; k < thick; k++) at(i, y - k, browColor);
    }
    if (expr === 'smile') {
      for (let i = 0; i < w; i++) at(i, 1 - Math.round(Math.sin((i / Math.max(w - 1, 1)) * Math.PI) * (style === 'line' || style === 'dot' ? 1 : 2)), INK);
      continue;
    }
    const tall = expr === 'surprise' ? 1 : 0;
    for (let i = 0; i < w; i++) {
      const y = lineY(i);
      const mid = i > 0 && i < w - 1;
      if (style === 'line') { at(i, y, INK); if (tall) at(i, y + 1, INK); continue; }
      if (style === 'dot') { if (mid) { at(i, y, INK); at(i, y + 1, INK); if (tall) at(i, y + 2, INK); } continue; }
      at(i, y - 1 - (style === 'round' && mid ? 1 : 0), INK);
      at(i, y, mid ? INK : '#f4e9df');
      if (mid) at(i, y + 1, i % 2 ? INK : '#6b4a48');
      if (style === 'lidded') at(i, y - 2, skin[0]);
      if (style === 'droop' && mid) at(i, y + 3, skin[0]);
      if (style === 'sharp') at(i, y - 2, i === w - 1 ? INK : skin[1]);
      if (style === 'round' && mid) at(i, y + 2, INK);
      if (tall && mid) at(i, y + 2, INK);
    }
    if (style === 'lash') { at(w, lineY(w - 1) - 2, INK); at(w + 1, lineY(w - 1) - 3, INK); }
    if (style === 'round') at(1, -1, '#ffffff');
  }
  // 鼻
  const [nose, n] = f.nose;
  const top = 39 - n;
  const [dark, mid, light] = skin;
  if (nose === 'line') { p.line(49, top, 49, 39, dark); p.line(47, 39, 49, 39, dark); }
  if (nose === 'hook') { p.line(48, top, 50, 37, dark); p.line(50, 37, 49, 40, dark); p.line(46, 40, 49, 40, dark); }
  if (nose === 'button') { p.dot(47, 38, dark); p.dot(48, 39, dark); p.dot(49, 39, dark); p.dot(50, 38, dark); p.dot(48, 37, light); }
  if (nose === 'wide') { p.line(49, top + 1, 50, 38, dark); p.line(45, 39, 51, 39, dark); p.dot(45, 38, dark); p.dot(51, 38, dark); }
  if (nose === 'bridge') { p.line(47, top, 47, 37, light); p.line(49, top, 50, 39, dark); p.line(47, 40, 49, 40, dark); }
  if (nose === 'point') { p.line(48, top, 51, 39, dark); p.line(48, 40, 50, 40, dark); p.line(47, top + 1, 47, 38, light); }
  if (nose === 'flat') { p.dot(46, 39, dark); p.dot(50, 39, dark); p.line(47, 38, 49, 38, light); }
  if (nose === 'ball') p.shape(ellipse(48.5, 38.5, n / 2 + 1, n / 2 + 0.5), [dark, mid, light]);
  // 口
  const [mw, curve, full] = f.mouth;
  const half = mw / 2;
  if (expr === 'surprise') p.shape(ellipse(48.5, 44, 1 + mw / 7, 1.6 + mw / 9), ['#4a1c20', '#5e252a', '#5e252a'], lip);
  else {
    const c = expr === 'smile' ? curve + 2 : curve;
    for (let x = Math.round(48 - half); x <= Math.round(48 + half); x++) {
      const y = Math.round(43 + c * (0.5 - ((x - 48) / half) ** 2));
      p.dot(x, y, lip);
      if (expr === 'smile' && mw > 6 && Math.abs(x - 48) < half - 2) p.dot(x, y - 1, '#f4e9df');
      if (full && Math.abs(x - 48) < half - 1) for (let k = 1; k <= full; k++) p.dot(x, y + k, k === full ? skin[0] : lip);
    }
  }
}

export const head = (p: Pixels, skin: Ramp) => {
  p.shape(poly(43, 40, 54, 40, 55, 55, 42, 55), [skin[0], skin[0], skin[1]]); // 首
  p.shape(union(ellipse(48, 31, 12, 14), poly(37, 32, 60, 32, 55, 43, 50, 47, 46, 47, 41, 43)), skin);
};

export const hands = (p: Pixels, skin: Ramp) => {
  for (const x of [39, 58]) {
    p.shape(ellipse(x, 101, 5, 4.5), skin);
    p.line(x - 2, 102, x - 2, 104, skin[0]); p.line(x + 1, 102, x + 1, 104, skin[0]);
  }
};
