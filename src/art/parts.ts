// 人物の絵で共通に使う色と、顔・頭・手。
import { Pixels, ellipse, poly, union, type Ramp } from './pixel';

export type Expr = 'normal' | 'smile' | 'surprise';

export const SKIN: Ramp = ['#a86a58', '#dba184', '#f2c3a2'];
export const SKIN_OLD: Ramp = ['#8f5a4c', '#c98f74', '#e2ad8e'];
export const GOLD: Ramp = ['#8a5f24', '#c8963f', '#f0cd76'];
export const INK = '#2a1a1c';

export function face(p: Pixels, expr: Expr, skin: Ramp, brow: string, lip: string, browThick = 1): void {
  const up = expr === 'surprise' ? -2 : expr === 'smile' ? -1 : 0;
  for (let t = 0; t < browThick; t++) {
    p.line(40, 29 + up - t, 45, 28 + up - t, brow);
    p.line(51, 28 + up - t, 56, 29 + up - t, brow);
  }
  for (const x of [41, 52]) {
    if (expr === 'smile') {
      p.line(x, 34, x + 1, 33, INK); p.line(x + 2, 33, x + 3, 34, INK);
    } else {
      p.line(x, 32, x + 3, 32, INK);
      p.dot(x, 33, '#f4e9df'); p.dot(x + 1, 33, INK); p.dot(x + 2, 33, INK); p.dot(x + 3, 33, '#f4e9df');
      p.dot(x + 1, 34, INK); p.dot(x + 2, 34, '#6b4a48');
      if (expr === 'surprise') { p.dot(x + 1, 35, INK); p.dot(x + 2, 35, INK); }
    }
  }
  // 鼻と頬
  p.line(49, 35, 49, 38, skin[0]); p.line(47, 39, 49, 39, skin[0]); p.dot(48, 35, skin[2]); p.dot(48, 36, skin[2]);
  p.dot(40, 38, '#d98a78'); p.dot(41, 38, '#d98a78'); p.dot(55, 38, '#d98a78'); p.dot(56, 38, '#d98a78');
  if (expr === 'surprise') p.shape(ellipse(48.5, 43.5, 2.2, 2.6), ['#4a1c20', '#5e252a', '#5e252a'], lip);
  else if (expr === 'smile') { p.line(44, 42, 46, 44, lip); p.line(46, 44, 50, 44, lip); p.line(50, 44, 52, 42, lip); p.line(46, 43, 50, 43, '#f4e9df'); }
  else { p.line(45, 43, 51, 43, lip); p.line(46, 44, 50, 44, skin[0]); }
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
