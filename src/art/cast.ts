// 顔ぶれ(docs/characters.md)の絵。体格、髪、服、かぶり物、持ち物の組み合わせで描き分ける。
import { Pixels, ellipse, poly, union, type Ramp } from './pixel';
import { GOLD, INK, SKIN, SKIN_OLD, face, hands, type Expr } from './parts';

const TAN: Ramp = ['#6e3f30', '#a96c50', '#c98b68'];
const PALE: Ramp = ['#b98478', '#ecc0a8', '#fbdcc6'];

const hair = {
  black: ['#14101a', '#272030', '#4a4058'], brown: ['#3a2014', '#623822', '#8c5a34'], chestnut: ['#5a2c14', '#8c4a22', '#bc7236'],
  grey: ['#76727a', '#a8a4a8', '#d8d4d0'], white: ['#a8a4a0', '#d6d2ca', '#f6f2e8'], blond: ['#9a6a28', '#cc9c46', '#eccb7a'],
  red: ['#6a2016', '#9c3822', '#c86038'], navy: ['#161c36', '#28335a', '#48568a'],
} satisfies Record<string, Ramp>;

const cloth = {
  navy: ['#1b2842', '#2e4268', '#4a6290'], black: ['#15131a', '#2a2730', '#46424e'], grey: ['#46464c', '#6a6a72', '#92929a'],
  white: ['#aeb0b4', '#dcdcd8', '#f8f6ee'], cream: ['#a89878', '#d8c8a4', '#f2e6c8'], brown: ['#48301c', '#6e4c2e', '#98704a'],
  camel: ['#7a5a30', '#a8824a', '#ceaa70'], red: ['#5c1a1c', '#8e2e2c', '#b8504a'], wine: ['#3c1428', '#62223e', '#8c3a5a'],
  green: ['#203c2c', '#34604a', '#528468'], olive: ['#3a3c1c', '#5e602e', '#868848'], teal: ['#123c44', '#1e606c', '#348a94'],
  blue: ['#203c68', '#3462a0', '#5a8cc8'], sky: ['#4a7090', '#72a0c0', '#a4cce0'], mustard: ['#7a5410', '#b48420', '#dcb040'],
  pink: ['#8a4858', '#bc7080', '#e0a0aa'], purple: ['#2c2050', '#473478', '#6a54a0'], orange: ['#8a3c14', '#c06020', '#e8883c'],
} satisfies Record<string, Ramp>;

type Draw = (p: Pixels) => void;
type Hair = 'short' | 'side' | 'bob' | 'long' | 'bun' | 'pony' | 'curly' | 'bald' | 'spiky' | 'twin' | 'slick' | 'braid';
type Wear = 'suit' | 'coat' | 'sweater' | 'apron' | 'kimono' | 'uniform' | 'labcoat' | 'gakuran' | 'hoodie' | 'vest' | 'dress' | 'tank';
type Look = {
  skin?: Ramp; face?: 'oval' | 'round' | 'long' | 'square'; width: number;
  hair: Hair; color: keyof typeof hair;
  wear: Wear; coat: keyof typeof cloth; inner?: keyof typeof cloth;
  eyes?: 'narrow' | 'sleepy' | 'big'; brows?: 'thick' | 'angry' | 'worried';
  glasses?: 'round' | 'square' | 'half'; beard?: 'stubble' | 'full' | 'mustache' | 'goatee';
  hat?: 'beret' | 'police' | 'straw' | 'knit' | 'fedora' | 'kerchief' | 'helmet' | 'headband' | 'ribbon';
  old?: boolean; earrings?: boolean; item?: Draw; back?: Draw; extra?: Draw;
};

const both = (f: (side: 1 | -1, x: (dx: number) => number) => void) => { for (const side of [-1, 1] as const) f(side, (dx) => 48 + side * dx); };

function hairBack(p: Pixels, style: Hair, c: Ramp): void {
  if (style === 'long') p.shape(poly(35, 24, 61, 24, 66, 50, 68, 80, 58, 76, 38, 76, 28, 80, 30, 50), c);
  if (style === 'bob') p.shape(poly(34, 24, 62, 24, 66, 48, 58, 52, 38, 52, 30, 48), c);
  if (style === 'pony') p.shape(union(ellipse(63, 30, 6, 7), poly(60, 30, 70, 34, 72, 58, 66, 66, 64, 48)), c);
  if (style === 'twin') both((_, x) => p.shape(union(ellipse(x(15), 34, 5, 6), poly(x(12), 34, x(19), 36, x(22), 62, x(16), 68)), c));
  if (style === 'braid') for (let i = 0; i < 7; i++) p.shape(ellipse(62 + i * 0.8, 44 + i * 6, 4 - i * 0.25, 4), c);
}

function hairFront(p: Pixels, style: Hair, c: Ramp): void {
  const crown = () => p.shape(poly(36, 30, 36, 20, 42, 15, 54, 15, 60, 20, 60, 30, 57, 23, 48, 21, 39, 23), c);
  switch (style) {
    case 'short': crown(); break;
    case 'side': crown(); p.shape(poly(38, 22, 44, 15, 58, 17, 61, 28, 52, 22, 40, 28), c); break;
    case 'slick': p.shape(poly(36, 28, 37, 18, 45, 13, 56, 14, 61, 20, 60, 28, 56, 20, 46, 19, 39, 22), c); p.line(44, 15, 52, 19, c[2]); break;
    case 'bob': case 'long': case 'braid':
      p.shape(poly(34, 40, 34, 22, 41, 14, 55, 14, 62, 22, 62, 40, 58, 38, 57, 26, 50, 24, 40, 27, 38, 38), c); break;
    case 'pony': case 'twin':
      p.shape(poly(35, 34, 35, 21, 42, 14, 55, 14, 61, 21, 61, 34, 57, 24, 52, 27, 48, 22, 43, 27, 39, 25), c); break;
    case 'bun': crown(); p.shape(ellipse(48, 11, 7, 6), c); break;
    case 'curly':
      for (const [x, y, r] of [[37, 24, 5], [41, 18, 6], [49, 15, 7], [57, 19, 6], [60, 26, 5], [45, 21, 4], [54, 22, 4]]) p.shape(ellipse(x, y, r, r), c);
      break;
    case 'spiky': crown(); for (const [x, y] of [[37, 14], [43, 8], [51, 10], [58, 12], [63, 20]]) p.shape(poly(x, y, x - 4 + (x - 48) * -0.1, 22, x + 5, 21), c); break;
    case 'bald': both((_, x) => p.shape(poly(x(14), 26, x(10), 26, x(10), 38, x(12), 40), c)); break;
  }
}

function body(p: Pixels, look: Look): void {
  const w = look.width;
  const c = cloth[look.coat];
  const inner = cloth[look.inner ?? 'white'];
  p.shape(poly(48 - w * 0.4, 52, 48 + w * 0.4, 52, 48 + w, 63, 48 + w + 4, 90, 48 + w + 5, 128, 48 - w - 5, 128, 48 - w - 4, 90, 48 - w, 63), c);
  const vee = () => p.shape(poly(40, 51, 56, 51, 48, 76), inner);
  switch (look.wear) {
    case 'suit': vee(); p.shape(poly(46, 55, 50, 55, 51, 70, 48, 76, 45, 70), cloth.red); p.line(40, 52, 47, 78, c[2]); p.line(56, 52, 49, 78, c[0]); p.line(48, 78, 48, 127, c[0]); break;
    case 'coat': vee(); p.shape(poly(37, 52, 44, 53, 46, 72, 38, 66), c); p.shape(poly(59, 52, 52, 53, 50, 72, 58, 66), c); for (const y of [80, 92, 104]) p.shape(ellipse(52, y, 1.6, 1.6), GOLD); break;
    case 'sweater': p.shape(poly(40, 50, 56, 50, 52, 58, 44, 58), inner); for (let y = 66; y < 126; y += 5) p.line(48 - w + 4, y, 48 + w - 4, y, c[0]); break;
    case 'vest': p.shape(poly(48 - w + 8, 60, 48 + w - 8, 60, 48 + w - 4, 128, 48 - w + 4, 128), inner); p.shape(poly(36, 56, 48, 82, 60, 56, 66, 128, 30, 128), c); for (const y of [88, 98]) p.shape(ellipse(48, y, 1.5, 1.5), GOLD); break;
    case 'apron': p.shape(poly(40, 50, 56, 50, 52, 60, 44, 60), c); p.shape(poly(34, 70, 62, 70, 66, 128, 30, 128), inner); p.line(35, 70, 40, 52, inner[0]); p.line(61, 70, 56, 52, inner[0]); p.shape(poly(40, 84, 56, 84, 55, 96, 41, 96), inner); break;
    case 'kimono': p.shape(poly(40, 50, 56, 50, 48, 72), inner); p.line(39, 50, 52, 80, c[2]); p.line(40, 50, 53, 80, c[0]); p.line(57, 50, 48, 72, c[2]); p.shape(poly(48 - w - 1, 90, 48 + w + 1, 90, 48 + w + 2, 104, 48 - w - 2, 104), inner); break;
    case 'uniform': p.shape(poly(42, 50, 54, 50, 48, 64), cloth.sky); p.shape(poly(46, 56, 50, 56, 49, 76, 47, 76), cloth.black); p.line(48, 76, 48, 127, c[0]); both((_, x) => { p.shape(poly(x(12), 60, x(22), 62, x(22), 66, x(12), 64), GOLD); p.shape(poly(x(7), 78, x(18), 78, x(18), 86, x(7), 86), c); }); break;
    case 'labcoat': p.shape(poly(38, 52, 58, 52, 56, 128, 40, 128), inner); p.shape(poly(36, 52, 43, 54, 45, 80, 38, 72), c); p.shape(poly(60, 52, 53, 54, 51, 80, 58, 72), c); p.line(30, 90, 40, 90, c[0]); break;
    case 'gakuran': p.shape(poly(42, 50, 54, 50, 54, 57, 42, 57), c); p.line(42, 53, 54, 53, '#f2ead6'); p.line(48, 57, 48, 127, c[0]); for (const y of [64, 76, 88, 100]) p.shape(ellipse(51, y, 1.8, 1.8), GOLD); break;
    case 'hoodie': p.shape(union(ellipse(48, 58, 17, 7), poly(34, 56, 62, 56, 48, 70)), c); p.line(45, 64, 44, 80, inner[2]); p.line(51, 64, 52, 80, inner[2]); p.shape(poly(34, 88, 62, 88, 66, 104, 30, 104), c); break;
    case 'dress': p.shape(poly(38, 50, 48, 62, 58, 50, 62, 58, 48, 68, 34, 58), inner); p.shape(ellipse(48, 66, 3, 3), GOLD); p.line(48, 72, 44, 127, c[0]); p.line(34, 88, 30, 127, c[0]); p.line(62, 88, 66, 127, c[0]); break;
    case 'tank': p.shape(poly(41, 50, 55, 50, 48, 60), look.skin ?? SKIN); p.line(48 - w + 5, 72, 48 + w - 5, 72, inner[2]); p.line(48 - w + 5, 75, 48 + w - 5, 75, inner[2]); break;
  }
}

function arms(p: Pixels, look: Look): void {
  const w = look.width;
  const c = look.wear === 'vest' ? cloth[look.inner ?? 'white'] : look.wear === 'tank' ? look.skin ?? SKIN : cloth[look.coat];
  both((_, x) => p.shape(poly(x(w - 3), 62, x(w - 11), 68, x(w - 10), 88, x(6), 97, x(12), 107, x(w + 2), 97, x(w + 5), 80), c));
}

function headShape(p: Pixels, skin: Ramp, shape: NonNullable<Look['face']>): void {
  p.shape(poly(43, 40, 54, 40, 55, 55, 42, 55), [skin[0], skin[0], skin[1]]);
  const outline = {
    oval: union(ellipse(48, 31, 12, 14), poly(37, 32, 60, 32, 55, 43, 50, 47, 46, 47, 41, 43)),
    round: ellipse(48, 32, 13.5, 14),
    long: union(ellipse(48, 30, 11, 14), poly(37, 30, 59, 30, 56, 44, 51, 50, 45, 50, 40, 44)),
    square: union(ellipse(48, 28, 12.5, 12), poly(36, 28, 61, 28, 60, 42, 54, 47, 42, 47, 36, 42)),
  }[shape];
  p.shape(outline, skin);
}

function features(p: Pixels, look: Look, expr: Expr, skin: Ramp): void {
  const brow = hair[look.color][look.color === 'white' || look.color === 'grey' ? 2 : 0];
  face(p, expr, skin, brow, '#93424a', look.brows === 'thick' ? 2 : 1);
  if (look.brows === 'angry') { p.line(41, 28, 45, 30, brow); p.line(55, 28, 51, 30, brow); }
  if (look.brows === 'worried') { p.line(40, 30, 45, 27, brow); p.line(56, 30, 51, 27, brow); }
  if (expr !== 'smile') for (const x of [41, 52]) {
    if (look.eyes === 'narrow') { p.line(x, 34, x + 3, 34, skin[1]); p.line(x, 33, x + 3, 33, INK); }
    if (look.eyes === 'sleepy') { p.line(x, 33, x + 3, 33, skin[0]); p.line(x - 1, 37, x + 3, 37, skin[0]); }
    if (look.eyes === 'big') { p.line(x, 31, x + 3, 31, INK); p.dot(x + 1, 35, INK); p.dot(x + 2, 35, '#7a5a58'); p.dot(x + 1, 33, '#ffffff'); }
  }
  if (look.old) { for (const x of [39, 57]) p.line(x, 36, x + (x < 48 ? 2 : -2), 38, skin[0]); p.line(44, 24, 52, 24, skin[0]); }
  const beard = hair[look.color];
  if (look.beard === 'stubble') for (let x = 40; x <= 56; x += 2) for (let y = 40; y <= 46; y += 2) p.dot(x + ((y / 2) % 2), y, skin[0]);
  if (look.beard === 'full') p.shape(poly(37, 36, 41, 42, 44, 40, 52, 40, 55, 42, 59, 36, 58, 50, 52, 58, 44, 58, 38, 50), beard);
  if (look.beard === 'mustache' || look.beard === 'full') p.shape(poly(48, 39, 43, 40, 40, 43, 45, 42, 48, 41, 51, 42, 56, 43, 53, 40), beard);
  if (look.beard === 'goatee') p.shape(poly(45, 46, 51, 46, 50, 54, 46, 54), beard);
  if (look.glasses) {
    const frame = look.glasses === 'half' ? '#8a6a30' : '#33303a';
    for (const cx of [42.5, 53.5]) {
      if (look.glasses === 'round') for (let a = 0; a < 40; a++) { const t = (a / 40) * Math.PI * 2; p.dot(Math.round(cx + Math.cos(t) * 5), Math.round(33 + Math.sin(t) * 4.5), frame); }
      else {
        const [x0, x1, y0, y1] = [Math.round(cx - 5), Math.round(cx + 4), look.glasses === 'half' ? 35 : 29, look.glasses === 'half' ? 38 : 37];
        p.line(x0, y1, x1, y1, frame); p.line(x0, y0, x0, y1, frame); p.line(x1, y0, x1, y1, frame);
        if (look.glasses === 'square') p.line(x0, y0, x1, y0, frame);
      }
    }
    p.line(47, 32, 49, 32, frame);
  }
  if (look.earrings) for (const x of [36, 60]) { p.dot(x, 41, GOLD[2]); p.dot(x, 42, GOLD[1]); }
}

function hat(p: Pixels, kind: NonNullable<Look['hat']>, coat: Ramp): void {
  if (kind === 'beret') { p.shape(union(ellipse(45, 16, 17, 7), ellipse(52, 13, 10, 6)), cloth.wine); p.line(44, 8, 46, 6, cloth.wine[0]); }
  if (kind === 'police') { p.shape(poly(34, 18, 38, 8, 58, 8, 62, 18), coat); p.shape(poly(33, 18, 63, 18, 61, 23, 35, 23), cloth.black); p.shape(ellipse(48, 14, 3, 3), GOLD); }
  if (kind === 'straw') { p.shape(union(ellipse(48, 20, 26, 5), ellipse(48, 14, 13, 9)), ['#9a7a34', '#ccaa5a', '#ecd28a']); p.shape(poly(35, 17, 61, 17, 61, 20, 35, 20), cloth.green); }
  if (kind === 'knit') { p.shape(poly(34, 24, 36, 13, 43, 8, 53, 8, 60, 13, 62, 24), cloth.mustard); p.shape(poly(34, 20, 62, 20, 62, 25, 34, 25), cloth.mustard); p.shape(ellipse(48, 6, 4, 4), cloth.cream); }
  if (kind === 'fedora') { p.shape(poly(36, 18, 39, 7, 48, 9, 57, 7, 60, 18), cloth.brown); p.shape(ellipse(48, 19, 20, 4), cloth.brown); p.line(37, 16, 59, 16, cloth.black[0]); }
  if (kind === 'kerchief') { p.shape(poly(34, 28, 36, 16, 44, 11, 52, 11, 60, 16, 62, 28, 56, 21, 40, 21), cloth.cream); p.shape(poly(60, 24, 68, 28, 61, 31), cloth.cream); }
  if (kind === 'helmet') { p.shape(poly(34, 22, 37, 11, 48, 7, 59, 11, 62, 22), cloth.mustard); p.shape(poly(31, 21, 65, 21, 65, 24, 31, 24), cloth.mustard); p.shape(ellipse(48, 14, 4, 4), cloth.white); }
  if (kind === 'headband') p.shape(poly(36, 21, 60, 21, 60, 25, 36, 25), cloth.white);
  if (kind === 'ribbon') { both((_, x) => p.shape(poly(x(2), 13, x(13), 6, x(13), 18), cloth.red)); p.shape(ellipse(48, 13, 3, 3), cloth.red); }
}

function person(look: Look) {
  return (p: Pixels, expr: Expr): void => {
    const skin = look.skin ?? (look.old ? SKIN_OLD : SKIN);
    const c = hair[look.color];
    look.back?.(p);
    hairBack(p, look.hair, c);
    body(p, look);
    headShape(p, skin, look.face ?? 'oval');
    features(p, look, expr, skin);
    hairFront(p, look.hair, c);
    if (look.hat) hat(p, look.hat, cloth[look.coat]);
    look.extra?.(p);
    arms(p, look);
    look.item?.(p);
    hands(p, skin);
  };
}

// ---- 持ち物。手は (39,101) と (58,101) ----
const sheet = (x: number, y: number, w: number, h: number, c: Ramp = cloth.white, rows = true): Draw => (p) => {
  p.shape(poly(x, y, x + w, y, x + w, y + h, x, y + h), c);
  if (rows) for (let row = y + 4; row < y + h - 2; row += 4) p.line(x + 3, row, x + w - 4, row, c[0]);
};
const book = (c: keyof typeof cloth, x = 38, y = 84): Draw => (p) => {
  p.shape(poly(x, y, x + 20, y, x + 20, y + 22, x, y + 22), cloth[c]);
  p.line(x + 3, y, x + 3, y + 21, cloth[c][0]); p.shape(poly(x + 6, y + 5, x + 16, y + 5, x + 16, y + 10, x + 6, y + 10), GOLD);
};
const cards: Draw = (p) => { for (let i = 0; i < 4; i++) sheet(36 + i * 4, 90 - i * 2, 13, 10, cloth.cream)(p); };

const items = {
  stone: (p: Pixels) => { p.shape(poly(40, 96, 43, 86, 52, 84, 58, 92, 55, 101, 43, 102), cloth.grey); p.line(46, 90, 52, 95, '#9ad0e0'); p.dot(50, 89, '#dff6ff'); },
  laptop: (p: Pixels) => { p.shape(poly(34, 82, 62, 82, 64, 103, 32, 103), cloth.grey); p.shape(ellipse(48, 92, 3, 3), cloth.sky); },
  guitar: (p: Pixels) => { p.line(28, 66, 48, 92, '#4a2a14'); p.line(29, 65, 49, 91, '#6e4422'); p.line(30, 65, 50, 91, '#4a2a14'); p.shape(union(ellipse(55, 98, 13, 11), ellipse(47, 90, 8, 8)), cloth.orange); p.shape(ellipse(52, 95, 3, 3), cloth.black); p.line(30, 67, 58, 103, '#e8e0c8'); },
  palette: (p: Pixels) => { p.shape(ellipse(45, 95, 13, 9), cloth.camel); for (const [x, y, c] of [[39, 93, '#c0392b'], [44, 90, '#2e6da8'], [50, 92, '#e0b030'], [49, 99, '#3c8c58']] as const) { p.dot(x, y, c); p.dot(x + 1, y, c); p.dot(x, y + 1, c); p.dot(x + 1, y + 1, c); } p.line(58, 100, 68, 74, '#5a3418'); p.line(68, 74, 70, 69, '#c0392b'); },
  vegetable: (p: Pixels) => { p.shape(union(ellipse(48, 97, 7, 8), poly(44, 96, 52, 96, 48, 110)), cloth.white); for (const [x, y] of [[42, 84], [48, 81], [54, 85]]) p.shape(ellipse(x, y, 4, 7), cloth.green); },
  camera: (p: Pixels) => { p.shape(poly(38, 88, 58, 88, 58, 103, 38, 103), cloth.black); p.shape(ellipse(48, 95, 5.5, 5.5), cloth.grey); p.shape(ellipse(48, 95, 2.5, 2.5), cloth.navy); p.shape(poly(42, 84, 50, 84, 50, 88, 42, 88), cloth.grey); },
  spoon: (p: Pixels) => { p.line(50, 102, 56, 80, '#8a8a92'); p.line(51, 102, 57, 80, '#d8d8de'); p.shape(ellipse(57, 76, 4, 6), cloth.white); },
  letters: (p: Pixels) => { sheet(36, 86, 22, 15, cloth.cream, false)(p); p.line(36, 86, 47, 95, cloth.cream[0]); p.line(58, 86, 47, 95, cloth.cream[0]); p.shape(ellipse(47, 95, 2, 2), cloth.red); },
  mask: (p: Pixels) => { p.shape(ellipse(48, 94, 9, 11), cloth.white); for (const x of [44, 52]) p.shape(ellipse(x, 91, 2, 2.4), cloth.black); p.line(44, 99, 52, 99, '#8e2e2c'); },
  tofu: (p: Pixels) => { p.shape(poly(36, 90, 60, 90, 58, 103, 38, 103), cloth.camel); p.shape(poly(41, 85, 55, 85, 55, 92, 41, 92), cloth.white); },
  lantern: (p: Pixels) => { p.line(48, 80, 48, 86, '#33303a'); p.shape(poly(42, 86, 54, 86, 56, 102, 40, 102), cloth.mustard); p.shape(ellipse(48, 94, 4, 5), ['#c88820', '#ffd870', '#fff4c0']); },
};

// ---- 顔ぶれ ----
export const cast = {
  mina: person({ width: 22, face: 'round', hair: 'bun', color: 'brown', wear: 'apron', coat: 'sky', inner: 'cream', item: sheet(36, 84, 22, 19, cloth.green) }),
  ren: person({ width: 23, face: 'long', hair: 'spiky', color: 'black', wear: 'hoodie', coat: 'grey', eyes: 'sleepy', item: sheet(39, 88, 18, 14) }),
  hal: person({ width: 27, face: 'square', hair: 'short', color: 'grey', wear: 'vest', coat: 'olive', inner: 'camel', skin: TAN, old: true, beard: 'stubble', hat: 'helmet', item: items.stone }),
  kai: person({ width: 24, hair: 'side', color: 'black', wear: 'sweater', coat: 'teal', glasses: 'square', item: items.laptop }),
  souma: person({ width: 26, face: 'long', hair: 'slick', color: 'grey', wear: 'labcoat', coat: 'white', inner: 'navy', brows: 'angry', beard: 'stubble', extra: (p) => { for (let i = 0; i < 26; i++) { p.dot(38 + Math.round(i * 0.15), 55 + i, '#3a3a42'); p.dot(58 - Math.round(i * 0.15), 55 + i, '#3a3a42'); } p.shape(ellipse(54, 84, 3.4, 3.4), cloth.grey); } }),
  shiori: person({ width: 23, hair: 'braid', color: 'chestnut', wear: 'kimono', coat: 'olive', inner: 'mustard', glasses: 'round', back: (p) => p.shape(poly(62, 56, 84, 60, 82, 104, 66, 100), cloth.brown), item: book('red') }),
  tokiwa: person({ width: 25, face: 'long', hair: 'bald', color: 'white', wear: 'vest', coat: 'brown', inner: 'cream', old: true, brows: 'thick', glasses: 'half', beard: 'goatee', item: book('green') }),
  aria: person({ width: 22, hair: 'long', color: 'red', wear: 'dress', coat: 'purple', inner: 'black', eyes: 'big', earrings: true, hat: 'fedora', item: items.guitar }),
  ruka: person({ width: 25, face: 'square', hair: 'pony', color: 'navy', wear: 'apron', coat: 'black', inner: 'camel', brows: 'angry', eyes: 'narrow', hat: 'beret', item: items.palette }),
  gen: person({ width: 31, face: 'square', hair: 'short', color: 'black', wear: 'uniform', coat: 'navy', brows: 'thick', skin: TAN, hat: 'police', item: book('black', 38, 86) }),
  madoka: person({ width: 22, face: 'round', hair: 'bob', color: 'black', wear: 'suit', coat: 'grey', earrings: true, item: sheet(40, 86, 17, 17, cloth.pink) }),
  kuramoto: person({ width: 26, hair: 'side', color: 'grey', wear: 'coat', coat: 'camel', old: true, glasses: 'square', beard: 'mustache', item: (p) => { sheet(34, 82, 28, 21)(p); p.line(39, 86, 57, 99, '#8e2e2c'); p.line(39, 99, 57, 86, '#2e6da8'); } }),
  irene: person({ width: 23, face: 'long', hair: 'long', color: 'blond', wear: 'coat', coat: 'green', inner: 'cream', skin: PALE, glasses: 'round', extra: (p) => { p.shape(union(ellipse(48, 55, 13, 5), poly(36, 53, 60, 53, 48, 66)), cloth.red); p.shape(poly(52, 60, 59, 58, 63, 82, 56, 84), cloth.red); }, item: book('blue') }),
  kotoha: person({ width: 20, face: 'round', hair: 'twin', color: 'black', wear: 'sweater', coat: 'mustard', glasses: 'round', eyes: 'big', item: cards }),
  noboru: person({ width: 28, hair: 'curly', color: 'brown', wear: 'vest', coat: 'teal', inner: 'white', skin: TAN, hat: 'straw', item: (p) => { sheet(36, 86, 24, 16, cloth.sky, false)(p); p.shape(poly(38, 100, 45, 91, 50, 97, 54, 93, 58, 100), cloth.green); p.shape(ellipse(54, 90, 2.4, 2.4), GOLD); } }),
  sae: person({ width: 23, hair: 'bob', color: 'brown', wear: 'suit', coat: 'navy', glasses: 'square', extra: (p) => { p.line(38, 56, 46, 78, '#2e6da8'); p.line(58, 56, 50, 78, '#2e6da8'); sheet(43, 78, 11, 9, cloth.white, false)(p); }, item: sheet(38, 90, 20, 13, cloth.camel) }),
  fuu: person({ width: 25, face: 'long', hair: 'long', color: 'white', wear: 'coat', coat: 'navy', inner: 'grey', eyes: 'narrow', hat: 'knit', item: items.lantern }),
  riku: person({ width: 26, hair: 'short', color: 'chestnut', wear: 'tank', coat: 'orange', skin: TAN, brows: 'thick', hat: 'headband', extra: (p) => p.shape(union(poly(36, 52, 42, 54, 46, 78, 38, 76), poly(60, 52, 54, 54, 50, 78, 58, 76)), cloth.white) }),
  yoshio: person({ width: 25, face: 'round', hair: 'short', color: 'black', wear: 'suit', coat: 'grey' }),
  nagi: person({ width: 21, hair: 'bob', color: 'grey', wear: 'sweater', coat: 'cream', inner: 'cream', eyes: 'sleepy', skin: PALE }),
  leon: person({ width: 27, face: 'long', hair: 'curly', color: 'blond', wear: 'coat', coat: 'wine', inner: 'white', brows: 'thick', beard: 'goatee', extra: (p) => { p.shape(poly(42, 52, 54, 52, 52, 66, 48, 62, 44, 66), cloth.white); p.shape(ellipse(62, 70, 4, 4), cloth.red); }, item: (p) => { sheet(52, 72, 16, 24, cloth.cream)(p); p.line(30, 100, 20, 78, '#e8e0c8'); p.line(20, 78, 17, 68, '#f8f4e4'); } }),
  tsumugi: person({ width: 20, face: 'round', hair: 'long', color: 'navy', wear: 'uniform', coat: 'black', eyes: 'big', hat: 'ribbon', item: (p) => { sheet(30, 84, 36, 19, cloth.cream, false)(p); p.line(34, 98, 44, 90, '#8e2e2c'); p.line(44, 90, 52, 95, '#8e2e2c'); p.line(52, 95, 61, 87, '#8e2e2c'); p.shape(poly(54, 93, 58, 99, 50, 99), cloth.green); } }),
  jin: person({ width: 24, hair: 'spiky', color: 'brown', wear: 'hoodie', coat: 'purple', eyes: 'sleepy', beard: 'stubble', item: (p) => { sheet(39, 82, 18, 21, cloth.white, false)(p); for (let i = 0; i < 4; i++) { p.line(41, 85 + i * 5, 55, 85 + i * 5, '#46424e'); p.line(41 + i * 5, 85, 41 + i * 5, 100, '#46424e'); } } }),
  dojima: person({ width: 33, face: 'square', hair: 'short', color: 'black', wear: 'apron', coat: 'white', inner: 'green', skin: TAN, brows: 'thick', beard: 'mustache', hat: 'headband', item: items.vegetable }),
  shigure: person({ width: 25, face: 'long', hair: 'slick', color: 'black', wear: 'vest', coat: 'black', inner: 'white', old: true, brows: 'worried', beard: 'mustache', extra: (p) => p.shape(poly(44, 52, 52, 52, 48, 56), cloth.black), item: items.camera }),
  momo: person({ width: 23, face: 'round', hair: 'curly', color: 'chestnut', wear: 'apron', coat: 'brown', inner: 'olive', eyes: 'big', hat: 'kerchief', item: items.spoon }),
  kusabi: person({ width: 25, hair: 'side', color: 'brown', wear: 'gakuran', coat: 'navy', brows: 'worried', hat: 'police', extra: (p) => { p.line(34, 60, 66, 100, '#48301c'); p.line(35, 60, 67, 100, '#6e4c2e'); p.shape(poly(62, 92, 82, 92, 80, 112, 64, 112), cloth.brown); }, item: items.letters }),
  olga: person({ width: 24, face: 'long', hair: 'bun', color: 'black', wear: 'dress', coat: 'black', inner: 'wine', skin: PALE, eyes: 'narrow', brows: 'angry', earrings: true, item: items.mask }),
  itsuki: person({ width: 29, face: 'square', hair: 'short', color: 'black', wear: 'kimono', coat: 'blue', inner: 'white', hat: 'headband', item: items.tofu }),
  hachi,
};

/** 図書館の案内をしていた旧型ロボット */
function hachi(p: Pixels, expr: Expr): void {
  const BODY: Ramp = ['#4a5a5e', '#7a9296', '#b4ccca'];
  const TRIM: Ramp = ['#7a5a2a', '#ac8440', '#d8b46a'];
  p.shape(poly(30, 60, 66, 60, 74, 72, 74, 128, 22, 128, 22, 72), BODY);
  p.shape(poly(36, 72, 60, 72, 60, 92, 36, 92), TRIM);
  for (let y = 76; y < 90; y += 4) p.line(40, y, 56, y, TRIM[0]);
  p.shape(poly(43, 50, 53, 50, 53, 60, 43, 60), TRIM);
  p.line(48, 14, 48, 6, '#4a5a5e'); p.shape(ellipse(48, 5, 2.6, 2.6), ['#8a3020', '#d85a3a', '#ff9a70']);
  p.shape(union(ellipse(48, 27, 16, 14), poly(32, 27, 64, 27, 64, 50, 32, 50)), BODY);
  for (const x of [28, 64]) p.shape(poly(x, 28, x + 4, 28, x + 4, 40, x, 40), TRIM);
  p.shape(poly(36, 24, 60, 24, 60, 45, 36, 45), ['#10201c', '#16302a', '#22463c']);
  const glow = '#8cf0c8';
  for (const x of [42, 54]) {
    if (expr === 'smile') { p.line(x - 2, 32, x, 30, glow); p.line(x, 30, x + 2, 32, glow); }
    else p.shape(ellipse(x, 31, expr === 'surprise' ? 3.4 : 2.4, expr === 'surprise' ? 3.4 : 2.4), [glow, glow, '#e0fff4']);
  }
  if (expr === 'surprise') p.shape(ellipse(48, 40, 2, 2), [glow, glow, glow]);
  else p.line(44, 40, 52, 40, glow);
  both((_, x) => p.shape(poly(x(22), 66, x(30), 74, x(28), 94, x(14), 102, x(10), 94, x(20), 86), BODY));
  for (const x of [39, 58]) p.shape(ellipse(x, 100, 5, 4.5), TRIM);
  sheet(40, 88, 17, 13, cloth.cream)(p);
}
