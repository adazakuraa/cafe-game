// 顔ぶれ(docs/characters.md)の絵。体格、髪、服、かぶり物、持ち物の組み合わせで描き分ける。
import { Pixels, ellipse, poly, union, type Ramp } from './pixel';
import { GOLD, INK, SKIN, SKIN_OLD, face, hands, type Expr, type Face } from './parts';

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
type Hair = 'short' | 'side' | 'bob' | 'long' | 'bun' | 'pony' | 'curly' | 'bald' | 'spiky' | 'twin' | 'slick' | 'braid'
  | 'buzz' | 'afro' | 'pompadour' | 'hime' | 'middle' | 'wavy' | 'odango' | 'messy' | 'mash' | 'topknot' | 'dreads' | 'undercut'
  | 'flattop' | 'thin' | 'uneven' | 'punch' | 'parted' | 'crop' | 'fluffy' | 'highbun';
type Wear = 'suit' | 'coat' | 'sweater' | 'apron' | 'kimono' | 'uniform' | 'labcoat' | 'gakuran' | 'hoodie' | 'vest' | 'dress' | 'tank'
  | 'turtle' | 'cardigan' | 'overalls' | 'happi' | 'sailor' | 'shawl' | 'trench' | 'suspenders' | 'tee' | 'jacket' | 'blouse';

/** 体型。sw は肩の半幅、ww は胴の半幅、dy は背丈(正で低い)、shoulder は肩の形、arm は腕の太さ。 */
const builds = {
  slim: { sw: 19, ww: 14, dy: 0, shoulder: 'square', arm: 7 },
  lanky: { sw: 23, ww: 16, dy: -6, shoulder: 'square', arm: 7 },
  average: { sw: 25, ww: 21, dy: 0, shoulder: 'round', arm: 8 },
  tall: { sw: 29, ww: 23, dy: -6, shoulder: 'square', arm: 9 },
  broad: { sw: 35, ww: 25, dy: -4, shoulder: 'square', arm: 12 },
  stout: { sw: 28, ww: 36, dy: 3, shoulder: 'round', arm: 11 },
  plump: { sw: 24, ww: 30, dy: 5, shoulder: 'round', arm: 10 },
  petite: { sw: 18, ww: 17, dy: 10, shoulder: 'round', arm: 7 },
  sloped: { sw: 22, ww: 22, dy: 2, shoulder: 'slope', arm: 8 },
  hunched: { sw: 26, ww: 27, dy: 8, shoulder: 'hunch', arm: 8 },
  power: { sw: 31, ww: 20, dy: -2, shoulder: 'peak', arm: 9 },
} as const;

type Look = {
  build: keyof typeof builds;
  skin?: Ramp;
  /** 輪郭: [頭の横幅, 額の高さ, あごの張り, あご先の高さ, あご先の幅] */
  jaw: [number, number, number, number, number];
  face: Face;
  hair: Hair; color: keyof typeof hair;
  wear: Wear; coat: keyof typeof cloth; inner?: keyof typeof cloth;
  blush?: boolean; marks?: ('freckles' | 'mole' | 'lips' | 'wrinkles' | 'scar')[];
  glasses?: Draw; beard?: (p: Pixels, c: Ramp, skin: Ramp) => void;
  hat?: 'beret' | 'police' | 'postman' | 'straw' | 'knit' | 'fedora' | 'kerchief' | 'helmet' | 'sportsband' | 'hachimaki' | 'tenugui' | 'ribbon' | 'headphones';
  old?: boolean; earrings?: boolean; item?: Draw; back?: Draw; extra?: Draw;
};
type Build = (typeof builds)[keyof typeof builds];

const both = (f: (side: 1 | -1, x: (dx: number) => number) => void) => { for (const side of [-1, 1] as const) f(side, (dx) => 48 + side * dx); };

function hairBack(p: Pixels, style: Hair, c: Ramp): void {
  if (style === 'long') p.shape(poly(35, 24, 61, 24, 66, 50, 68, 80, 58, 76, 38, 76, 28, 80, 30, 50), c);
  if (style === 'hime') p.shape(poly(33, 22, 63, 22, 65, 86, 31, 86), c);
  if (style === 'wavy') both((_, x) => { for (const [dx, y, r] of [[13, 30, 8], [16, 40, 7], [13, 50, 7], [17, 59, 6]]) p.shape(ellipse(x(dx), y, r, r), c); });
  if (style === 'bob') p.shape(poly(34, 24, 62, 24, 66, 48, 58, 52, 38, 52, 30, 48), c);
  if (style === 'pony') p.shape(union(ellipse(63, 30, 6, 7), poly(60, 30, 70, 34, 72, 58, 66, 66, 64, 48)), c);
  if (style === 'twin') both((_, x) => p.shape(union(ellipse(x(15), 34, 5, 6), poly(x(12), 34, x(19), 36, x(22), 62, x(16), 68)), c));
  if (style === 'braid') for (let i = 0; i < 7; i++) p.shape(ellipse(62 + i * 0.8, 44 + i * 6, 4 - i * 0.25, 4), c);
  if (style === 'afro') p.shape(ellipse(48, 24, 23, 21), c);
  if (style === 'dreads') both((_, x) => { for (const [dx, len] of [[11, 54], [15, 48], [19, 40]]) for (let y = 22; y < len; y += 4) p.shape(ellipse(x(dx + (y - 22) * 0.08), y, 2.4, 2.8), c); });
}

function hairFront(p: Pixels, style: Hair, c: Ramp): void {
  const crown = () => p.shape(poly(36, 30, 36, 20, 42, 15, 54, 15, 60, 20, 60, 30, 57, 23, 48, 21, 39, 23), c);
  const puffs = (list: number[][]) => { for (const [x, y, r] of list) p.shape(ellipse(x, y, r, r), c); };
  switch (style) {
    case 'short': crown(); break;
    case 'side': crown(); p.shape(poly(38, 22, 44, 15, 58, 17, 61, 28, 52, 22, 40, 28), c); break;
    case 'slick': p.shape(poly(36, 28, 37, 18, 45, 13, 56, 14, 61, 20, 60, 28, 56, 20, 46, 19, 39, 22), c); p.line(44, 15, 52, 19, c[2]); break;
    case 'bob': case 'long': case 'braid':
      p.shape(poly(34, 40, 34, 22, 41, 14, 55, 14, 62, 22, 62, 40, 58, 38, 57, 26, 50, 24, 40, 27, 38, 38), c); break;
    case 'pony': case 'twin':
      p.shape(poly(35, 34, 35, 21, 42, 14, 55, 14, 61, 21, 61, 34, 57, 24, 52, 27, 48, 22, 43, 27, 39, 25), c); break;
    case 'bun': crown(); puffs([[48, 11, 7]]); break;
    case 'topknot': p.shape(poly(38, 22, 40, 16, 48, 14, 56, 16, 58, 22, 48, 19), c); puffs([[48, 8, 5]]); break;
    case 'odango': p.shape(poly(35, 32, 36, 20, 43, 14, 53, 14, 60, 20, 61, 32, 56, 22, 48, 25, 40, 22), c); puffs([[34, 15, 6], [62, 15, 6]]); break;
    case 'curly': puffs([[37, 24, 5], [41, 18, 6], [49, 15, 7], [57, 19, 6], [60, 26, 5], [45, 21, 4], [54, 22, 4]]); break;
    case 'afro': puffs([[35, 22, 7], [41, 14, 8], [50, 11, 9], [58, 15, 8], [62, 24, 6], [46, 19, 5], [54, 20, 4]]); break;
    case 'spiky': crown(); for (const [x, y] of [[37, 14], [43, 8], [51, 10], [58, 12], [63, 20]]) p.shape(poly(x, y, x - 4 + (x - 48) * -0.1, 22, x + 5, 21), c); break;
    case 'messy': crown(); puffs([[38, 20, 4], [45, 15, 5], [55, 16, 5], [60, 23, 4]]); p.line(52, 11, 56, 6, c[1]); p.line(40, 24, 36, 30, c[1]); p.line(50, 20, 46, 28, c[1]); break;
    case 'mash': p.shape(union(ellipse(48, 20, 15, 10), poly(34, 20, 62, 20, 62, 26, 34, 26)), c); break;
    case 'hime': p.shape(poly(34, 44, 34, 20, 42, 13, 54, 13, 62, 20, 62, 44, 58, 44, 58, 26, 38, 26, 38, 44), c); break;
    case 'middle': p.shape(poly(35, 42, 35, 20, 43, 14, 48, 17, 53, 14, 61, 20, 61, 42, 57, 30, 49, 20, 47, 20, 39, 30), c); break;
    case 'wavy': puffs([[39, 21, 6], [46, 16, 6], [55, 17, 7], [60, 25, 5]]); break;
    case 'pompadour': p.shape(union(ellipse(50, 13, 14, 9), poly(36, 30, 37, 16, 60, 16, 61, 30, 56, 22, 40, 22)), c); p.line(42, 13, 58, 9, c[2]); break;
    case 'undercut': p.shape(poly(37, 20, 42, 11, 56, 10, 64, 16, 62, 22, 52, 19, 40, 23), c); both((_, x) => { for (let y = 22; y < 32; y += 2) for (let d = 10; d < 13; d++) p.dot(x(d) - (x(d) > 48 ? 1 : 0), y + (d % 2), c[1]); }); break;
    case 'dreads': crown(); puffs([[40, 18, 4], [48, 15, 5], [56, 18, 4]]); break;
    case 'buzz': p.shape(poly(37, 24, 38, 19, 43, 16, 53, 16, 58, 19, 59, 24, 53, 20, 43, 20), c, null); break;
    case 'flattop': p.shape(poly(36, 27, 37, 11, 59, 11, 60, 27, 56, 19, 40, 19), c); break;
    case 'thin': both((_, x) => p.shape(poly(x(14), 24, x(9), 22, x(10), 32, x(13), 38), c)); for (const x of [40, 45, 51]) p.line(x, 17, x + 8, 20, c[1]); break;
    case 'uneven': p.shape(poly(33, 46, 34, 20, 42, 13, 55, 14, 63, 22, 62, 34, 57, 36, 58, 27, 52, 29, 47, 25, 42, 28, 39, 26, 39, 47), c); break;
    case 'punch': for (let y = 13; y < 26; y += 4) for (let x = 38; x < 60; x += 4) if (y < 22 || x < 41 || x > 54) p.shape(ellipse(x + ((y / 4) % 2), y, 2.8, 2.6), c); break;
    case 'parted': p.shape(poly(36, 32, 36, 19, 42, 14, 56, 13, 61, 21, 60, 32, 57, 22, 44, 20, 42, 24, 39, 24), c); p.line(43, 14, 44, 20, c[0]); p.line(46, 18, 58, 19, c[2]); break;
    case 'crop': p.shape(poly(37, 30, 39, 24, 57, 24, 59, 30, 55, 27, 41, 27), c); break;
    case 'fluffy': for (const [x, y, rx, ry] of [[36, 28, 6, 8], [42, 17, 8, 5], [53, 16, 8, 6], [61, 27, 6, 9], [62, 40, 4, 5], [34, 39, 4, 5]]) p.shape(ellipse(x, y, rx, ry), c); break;
    case 'highbun': p.shape(poly(36, 30, 37, 18, 46, 13, 57, 15, 60, 30, 55, 18, 42, 18), c); p.shape(ellipse(56, 13, 7, 6), c); p.shape(poly(38, 19, 52, 19, 40, 31), c); break;
    case 'bald': both((_, x) => p.shape(poly(x(14), 26, x(10), 26, x(10), 38, x(12), 40), c)); break;
  }
}

/** 肩から下の輪郭。肩の形で、首からの落ち方が変わる。 */
function torso(b: Build, grow = 0) {
  const { sw, ww, dy } = b;
  const side = {
    square: [[8, 51], [sw - 10, 54], [sw - 5, 56], [sw - 2, 60], [sw, 66], [sw, 74]],
    round: [[8, 51], [sw - 9, 55], [sw - 2, 60], [sw, 70]],
    slope: [[7, 50], [12, 57], [sw - 3, 66], [sw, 78]],
    hunch: [[10, 47], [sw - 8, 49], [sw, 56], [sw + 1, 68]],
    peak: [[8, 52], [sw - 10, 54], [sw - 5, 56], [sw - 2, 61], [sw - 2, 68], [sw - 4, 74]],
  }[b.shoulder].map(([x, y]) => [x + grow, y + dy - grow]);
  const right = [...side, [ww + grow, 92], [ww + 2 + grow, 128]];
  return poly(...right.flatMap(([x, y]) => [48 + x, y]), ...right.reverse().flatMap(([x, y]) => [48 - x, y]));
}

function body(p: Pixels, look: Look, b: Build): void {
  const c = cloth[look.coat];
  const inner = cloth[look.inner ?? 'white'];
  const { sw, ww, dy } = b;
  const skin = look.skin ?? SKIN;
  const y = (v: number) => v + dy;
  const buttons = (x: number, from: number) => { for (let v = from; v < 112; v += 11) p.shape(ellipse(x, v, 1.6, 1.6), GOLD); };
  p.shape(torso(b), c);
  const vee = (deep = 24) => p.shape(poly(40, y(51), 56, y(51), 48, y(51 + deep)), inner);
  switch (look.wear) {
    case 'suit': vee(); p.shape(poly(46, y(55), 50, y(55), 51, y(70), 48, y(76), 45, y(70)), cloth.red); p.line(40, y(52), 47, y(78), c[2]); p.line(56, y(52), 49, y(78), c[0]); p.line(48, y(78), 48, 127, c[0]); break;
    case 'coat': vee(); p.shape(poly(37, y(52), 44, y(53), 46, y(72), 38, y(66)), c); p.shape(poly(59, y(52), 52, y(53), 50, y(72), 58, y(66)), c); buttons(52, y(80)); break;
    case 'trench': vee(18); p.shape(poly(34, y(50), 45, y(54), 44, y(74), 33, y(62)), c); p.shape(poly(62, y(50), 51, y(54), 52, y(74), 63, y(62)), c); p.shape(poly(48 - ww, 90, 48 + ww, 90, 48 + ww, 96, 48 - ww, 96), cloth.brown); buttons(44, y(76)); buttons(53, y(76)); break;
    case 'jacket': vee(40); p.line(40, y(52), 45, 127, c[2]); p.line(56, y(52), 52, 127, c[0]); p.shape(poly(38, y(50), 44, y(52), 36, y(62)), c); p.shape(poly(58, y(50), 52, y(52), 60, y(62)), c); break;
    case 'sweater': p.shape(poly(40, y(50), 56, y(50), 52, y(58), 44, y(58)), inner); for (let v = y(66); v < 126; v += 5) p.line(48 - ww + 4, v, 48 + ww - 4, v, c[0]); break;
    case 'turtle': p.shape(poly(41, y(45), 55, y(45), 57, y(56), 39, y(56)), c); p.line(42, y(49), 54, y(49), c[0]); break;
    case 'tee': p.shape(ellipse(48, y(52), 8, 5), skin); p.shape(poly(42, y(68), 54, y(68), 54, y(78), 42, y(78)), inner); break;
    case 'vest': p.shape(torso(b), inner); p.shape(poly(38, y(53), 48, y(80), 58, y(53), 48 + sw - 10, y(60), 48 + ww - 3, 100, 48 + ww - 2, 128, 48 - ww + 2, 128, 48 - ww + 3, 100, 48 - sw + 10, y(60)), c); buttons(48, 88); break;
    case 'cardigan': p.shape(poly(40, y(51), 56, y(51), 55, 128, 41, 128), inner); p.line(39, y(51), 41, 127, c[2]); p.line(57, y(51), 55, 127, c[0]); buttons(58, y(72)); break;
    case 'suspenders': vee(14); both((_, x) => { p.shape(poly(x(6), y(54), x(11), y(54), x(13), 128, x(8), 128), inner); p.shape(ellipse(x(10), 96, 2, 2), GOLD); }); break;
    case 'overalls': p.shape(poly(38, y(50), 58, y(50), 54, y(60), 42, y(60)), inner); p.shape(poly(48 - ww + 5, y(74), 48 + ww - 5, y(74), 48 + ww, 128, 48 - ww, 128), inner); both((_, x) => { p.shape(poly(x(8), y(54), x(13), y(54), x(ww - 5), y(76), x(ww - 10), y(76)), inner); p.shape(ellipse(x(ww - 8), y(77), 2, 2), GOLD); }); p.shape(poly(40, y(82), 56, y(82), 55, y(92), 41, y(92)), inner); break;
    case 'apron': p.shape(poly(40, y(50), 56, y(50), 52, y(60), 44, y(60)), c); p.shape(poly(34, y(70), 62, y(70), 48 + ww, 128, 48 - ww, 128), inner); p.line(35, y(70), 40, y(52), inner[0]); p.line(61, y(70), 56, y(52), inner[0]); p.shape(poly(40, y(84), 56, y(84), 55, y(96), 41, y(96)), inner); break;
    case 'kimono': p.shape(poly(40, y(50), 56, y(50), 48, y(72)), inner); p.line(39, y(50), 52, y(80), c[2]); p.line(40, y(50), 53, y(80), c[0]); p.line(57, y(50), 48, y(72), c[2]); p.shape(poly(48 - ww - 1, 90, 48 + ww + 1, 90, 48 + ww + 2, 104, 48 - ww - 2, 104), inner); break;
    case 'happi': p.shape(poly(40, y(50), 56, y(50), 50, 128, 46, 128), inner); both((_, x) => { p.shape(poly(x(6), y(50), x(11), y(50), x(9), 128, x(3), 128), cloth.black); for (let v = y(64); v < 110; v += 9) p.shape(poly(x(6), v, x(8), v, x(8), v + 5, x(6), v + 5), cloth.white); }); break;
    case 'uniform': p.shape(poly(42, y(50), 54, y(50), 48, y(64)), cloth.sky); p.shape(poly(46, y(56), 50, y(56), 49, y(76), 47, y(76)), cloth.black); p.line(48, y(76), 48, 127, c[0]); both((_, x) => { p.shape(poly(x(sw - 16), y(56), x(sw - 4), y(57), x(sw - 4), y(61), x(sw - 16), y(60)), GOLD); p.shape(poly(x(7), y(76), x(18), y(76), x(18), y(84), x(7), y(84)), c); }); break;
    case 'labcoat': p.shape(poly(38, y(52), 58, y(52), 56, 128, 40, 128), inner); p.shape(poly(36, y(52), 43, y(54), 45, y(80), 38, y(72)), c); p.shape(poly(60, y(52), 53, y(54), 51, y(80), 58, y(72)), c); break;
    case 'gakuran': p.shape(poly(42, y(47), 54, y(47), 54, y(56), 42, y(56)), c); p.line(42, y(50), 54, y(50), '#f2ead6'); p.line(48, y(56), 48, 127, c[0]); buttons(51, y(64)); break;
    case 'sailor': p.shape(poly(34, y(52), 44, y(50), 48, y(72), 52, y(50), 62, y(52), 64, y(68), 52, y(72), 48, y(78), 44, y(72), 32, y(68)), c); p.line(34, y(66), 43, y(70), inner[2]); p.line(62, y(66), 53, y(70), inner[2]); p.shape(poly(45, y(72), 51, y(72), 54, y(88), 48, y(82), 42, y(88)), cloth.red); break;
    case 'blouse': p.shape(poly(40, y(49), 48, y(57), 56, y(49), 58, y(58), 48, y(62), 38, y(58)), inner); both((_, x) => p.shape(poly(x(1), y(62), x(11), y(57), x(9), y(70)), inner)); p.shape(ellipse(48, y(62), 2.6, 2.6), inner); break;
    case 'shawl': p.shape(poly(40, y(50), 56, y(50), 48 + sw + 3, y(74), 48, y(94), 48 - sw - 3, y(74)), inner); p.line(48 - sw, y(74), 48, y(89), inner[0]); p.line(48 + sw, y(74), 48, y(89), inner[0]); p.shape(ellipse(48, y(60), 3, 3), GOLD); break;
    case 'hoodie': p.shape(union(ellipse(48, y(57), 18, 8), poly(33, y(55), 63, y(55), 48, y(70))), c); p.line(45, y(64), 44, y(82), inner[2]); p.line(51, y(64), 52, y(82), inner[2]); p.shape(poly(34, 90, 62, 90, 66, 106, 30, 106), c); break;
    case 'dress': p.shape(poly(38, y(50), 48, y(62), 58, y(50), 62, y(58), 48, y(68), 34, y(58)), inner); p.shape(ellipse(48, y(66), 3, 3), GOLD); p.line(48, y(72), 44, 127, c[0]); p.line(36, 90, 32, 127, c[0]); p.line(60, 90, 64, 127, c[0]); break;
    case 'tank': p.shape(torso(b), skin); p.shape(poly(38, y(52), 44, y(52), 48, y(62), 52, y(52), 58, y(52), 48 + ww - 3, y(76), 48 + ww, 128, 48 - ww, 128, 48 - ww + 3, y(76)), c); p.line(48 - ww + 4, y(80), 48 + ww - 4, y(80), inner[2]); break;
  }
}

function arms(p: Pixels, look: Look, b: Build): void {
  const { sw, ww, dy, arm } = b;
  const bare = look.wear === 'tank' ? look.skin ?? SKIN : null;
  const short = look.wear === 'tee';
  const c = look.wear === 'vest' || look.wear === 'overalls' || look.wear === 'suspenders' ? cloth[look.inner ?? 'white'] : bare ?? cloth[look.coat];
  const top = (b.shoulder === 'slope' ? 74 : 60) + dy;
  const out = Math.max(sw, ww) + 2;
  const puff = look.wear === 'kimono' || look.wear === 'happi';
  both((_, x) => {
    const shape = poly(x(sw - 7), top - 1, x(sw - 3 - arm), top + 7, x(out - arm - 3), 88, x(6), 97, x(12), 108, x(out + 1), 98, ...(puff ? [x(out + 2), 99, x(out + 1), 80] : [x(out + 2), 82]), x(sw), top + 10, x(sw - 3), top + 3);
    p.shape(shape, c);
    if (short) p.shape(poly(x(out - 2), 84, x(out - arm - 3), 88, x(6), 97, x(12), 108, x(out + 1), 98), look.skin ?? SKIN);
  });
}

function headShape(p: Pixels, skin: Ramp, [rx, top, jaw, chin, tip]: Look['jaw'], thick: number): void {
  p.shape(poly(48 - thick, 40, 48 + thick + 1, 40, 49 + thick + 1, 55, 47 - thick, 55), [skin[0], skin[0], skin[1]]);
  const mid = (jaw + tip) / 2;
  p.shape(union(
    ellipse(48, top + 14, rx, 14),
    poly(48 - rx + 1, 31, 48 + rx, 31, 48 + jaw, 40, 48 + mid, chin - 2, 48 + tip, chin, 48 - tip, chin, 48 - mid, chin - 2, 48 - jaw, 40),
  ), skin);
}

function features(p: Pixels, look: Look, expr: Expr, skin: Ramp): void {
  const brow = hair[look.color][look.color === 'white' || look.color === 'grey' ? 2 : 0];
  face(p, expr, skin, brow, look.marks?.includes('lips') ? '#a82838' : '#93424a', look.face);
  if (look.blush) for (const x of [39, 40, 41, 55, 56, 57]) p.dot(x, 39, '#d98a78');
  for (const mark of look.marks ?? []) {
    if (mark === 'freckles') for (const [x, y] of [[39, 37], [42, 39], [41, 36], [55, 37], [53, 39], [57, 36]]) p.dot(x, y, skin[0]);
    if (mark === 'mole') p.dot(53, 46, INK);
    if (mark === 'wrinkles') { p.line(43, 22, 53, 22, skin[0]); p.line(41, 39, 43, 44, skin[0]); p.line(55, 39, 53, 44, skin[0]); }
    if (mark === 'scar') p.line(54, 25, 58, 31, '#b0605a');
  }
  if (look.old) { p.line(38, 36, 40, 38, skin[0]); p.line(58, 36, 56, 38, skin[0]); p.line(44, 23, 52, 23, skin[0]); }
  look.beard?.(p, hair[look.color], skin);
  look.glasses?.(p);
  if (look.earrings) for (const x of [36, 60]) { p.dot(x, 41, GOLD[2]); p.dot(x, 42, GOLD[1]); p.dot(x, 43, GOLD[2]); }
}

// ---- ヒゲ。一人ずつ別の形 ----
const beards = {
  /** ハル: もじゃもじゃの長いひげ */
  bushy: (p: Pixels, c: Ramp) => { p.shape(union(poly(36, 34, 40, 41, 56, 41, 60, 34, 61, 52, 35, 52), ellipse(40, 52, 6, 7), ellipse(48, 57, 8, 9), ellipse(56, 52, 6, 7)), c); p.line(44, 44, 52, 44, c[0]); },
  /** ソウマ: あごだけのまばらな無精ひげ */
  patchy: (p: Pixels, _: Ramp, skin: Ramp) => { for (const [x, y] of [[39, 40], [40, 43], [43, 47], [45, 46], [47, 48], [50, 47], [52, 46], [56, 42], [57, 40], [44, 40], [52, 40]]) p.dot(x, y, skin[0]); },
  /** トキワ: 細く長く垂れるあごひげ */
  sage: (p: Pixels, c: Ramp) => { p.shape(poly(44, 46, 52, 46, 51, 58, 49, 68, 47, 60), c); p.line(44, 41, 41, 46, c[1]); p.line(52, 41, 55, 46, c[1]); },
  /** クラモト: 短く刈りそろえた四角い口ひげ */
  brush: (p: Pixels, c: Ramp) => p.shape(poly(44, 40, 53, 40, 54, 43, 43, 43), c),
  /** レオン: ぴんと跳ねた口ひげと、下唇の下のひげ */
  waxed: (p: Pixels, c: Ramp) => { p.line(48, 41, 43, 42, c[0]); p.line(43, 42, 39, 38, c[0]); p.line(48, 41, 53, 42, c[0]); p.line(53, 42, 57, 38, c[0]); p.shape(poly(47, 46, 50, 46, 48, 50), c); },
  /** ジン: もみあげからあごの青い剃り跡 */
  shadow: (p: Pixels) => { for (let x = 39; x <= 57; x++) for (let y = 40; y <= 47; y++) if ((x + y) % 3 === 0 && (y > 44 || Math.abs(x - 48) > 5)) p.dot(x, y, '#8a7078'); },
  /** ドウジマ: 口の両脇まで下がる太いひげ */
  horseshoe: (p: Pixels, c: Ramp) => { p.shape(poly(41, 40, 56, 40, 57, 42, 40, 42), c); p.shape(poly(40, 41, 43, 41, 43, 49, 40, 48), c); p.shape(poly(54, 41, 57, 41, 57, 48, 54, 49), c); },
  /** シグレ: 鉛筆で引いたような細い口ひげ */
  pencil: (p: Pixels, c: Ramp) => { p.line(43, 42, 47, 41, c[0]); p.line(50, 41, 54, 42, c[0]); },
  /** ノボル: 輪郭をふちどるひげ */
  strap: (p: Pixels, c: Ramp) => p.shape(poly(34, 33, 36, 33, 39, 43, 44, 47, 52, 47, 57, 43, 60, 33, 62, 33, 59, 47, 53, 51, 43, 51, 37, 47), c, null),
};

// ---- 眼鏡。一人ずつ別の形 ----
const ring = (p: Pixels, cx: number, cy: number, rx: number, ry: number, color: string, from = 0, to = 1) => {
  for (let a = 0; a <= 60; a++) { const t = (from + ((to - from) * a) / 60) * Math.PI * 2; p.dot(Math.round(cx + Math.cos(t) * rx), Math.round(cy + Math.sin(t) * ry), color); }
};
const box = (p: Pixels, x0: number, y0: number, x1: number, y1: number, color: string) => { p.line(x0, y0, x1, y0, color); p.line(x0, y1, x1, y1, color); p.line(x0, y0, x0, y1, color); p.line(x1, y0, x1, y1, color); };
const specs = {
  thick: (p: Pixels) => { for (const x of [37, 50]) { box(p, x, 30, x + 9, 37, '#17151c'); p.line(x, 29, x + 9, 29, '#17151c'); } p.line(46, 31, 50, 31, '#17151c'); },
  oval: (p: Pixels) => { for (const cx of [42, 54]) ring(p, cx, 34, 4.4, 2.8, '#7a4a24'); p.line(46, 33, 50, 33, '#7a4a24'); },
  halfmoon: (p: Pixels) => { for (const cx of [43, 53]) { ring(p, cx, 37, 4.5, 3.5, '#8a6a30', 0, 0.5); p.line(cx - 4, 37, cx + 4, 37, '#8a6a30'); } p.line(47, 37, 49, 37, '#8a6a30'); },
  rimless: (p: Pixels) => { for (const x of [37, 50]) { p.line(x, 30, x + 2, 30, GOLD[1]); p.line(x + 7, 37, x + 9, 37, '#e8f4f8'); p.dot(x + 1, 31, '#ffffff'); } p.line(46, 32, 50, 32, GOLD[1]); p.line(36, 32, 34, 31, GOLD[1]); p.line(59, 32, 62, 31, GOLD[1]); },
  catEye: (p: Pixels) => { const c = '#7a1e28'; p.line(36, 28, 40, 30, c); p.line(40, 30, 46, 31, c); p.line(46, 31, 44, 36, c); p.line(44, 36, 39, 36, c); p.line(39, 36, 36, 28, c); p.line(60, 28, 56, 30, c); p.line(56, 30, 50, 31, c); p.line(50, 31, 52, 36, c); p.line(52, 36, 57, 36, c); p.line(57, 36, 60, 28, c); p.line(46, 32, 50, 32, c); },
  huge: (p: Pixels) => { for (const cx of [41, 55]) ring(p, cx, 35, 6.6, 6.6, '#a8322c'); p.line(47, 33, 49, 33, '#a8322c'); },
  topRim: (p: Pixels) => { for (const x of [38, 50]) { p.line(x, 29, x + 8, 29, '#2a3450'); p.line(x, 30, x + 8, 30, '#2a3450'); p.line(x, 30, x, 34, '#2a3450'); } p.line(46, 30, 50, 30, '#2a3450'); },
};

function hat(p: Pixels, kind: NonNullable<Look['hat']>, coat: Ramp): void {
  if (kind === 'beret') { p.shape(union(ellipse(45, 16, 17, 7), ellipse(52, 13, 10, 6)), cloth.wine); p.line(44, 8, 46, 6, cloth.wine[0]); }
  if (kind === 'police') { p.shape(poly(34, 18, 38, 8, 58, 8, 62, 18), coat); p.shape(poly(33, 18, 63, 18, 61, 23, 35, 23), cloth.black); p.shape(ellipse(48, 14, 3, 3), GOLD); }
  if (kind === 'postman') { p.shape(poly(36, 21, 35, 11, 45, 9, 61, 12, 60, 21), coat); p.shape(poly(36, 17, 60, 17, 60, 21, 36, 21), cloth.red); p.shape(poly(40, 21, 58, 21, 54, 25, 44, 25), cloth.black); }
  if (kind === 'straw') { p.shape(union(ellipse(48, 19, 27, 5), ellipse(48, 13, 12, 9)), ['#9a7a34', '#ccaa5a', '#ecd28a']); p.shape(poly(36, 16, 60, 16, 60, 19, 36, 19), cloth.green); }
  if (kind === 'knit') { p.shape(poly(34, 24, 36, 13, 43, 8, 53, 8, 60, 13, 62, 24), cloth.mustard); p.shape(poly(34, 20, 62, 20, 62, 25, 34, 25), cloth.mustard); p.shape(ellipse(48, 6, 4, 4), cloth.cream); }
  if (kind === 'fedora') { p.shape(poly(36, 18, 39, 7, 48, 9, 57, 7, 60, 18), cloth.brown); p.shape(ellipse(48, 19, 20, 4), cloth.brown); p.line(37, 16, 59, 16, cloth.black[0]); }
  if (kind === 'kerchief') { p.shape(poly(34, 28, 36, 16, 44, 11, 52, 11, 60, 16, 62, 28, 56, 21, 40, 21), cloth.cream); p.shape(poly(60, 24, 68, 28, 61, 31), cloth.cream); }
  if (kind === 'helmet') { p.shape(poly(34, 22, 37, 11, 48, 7, 59, 11, 62, 22), cloth.mustard); p.shape(poly(31, 21, 65, 21, 65, 24, 31, 24), cloth.mustard); p.shape(ellipse(48, 14, 4, 4), cloth.white); }
  if (kind === 'sportsband') { p.shape(poly(35, 22, 61, 22, 61, 26, 35, 26), cloth.red); p.line(36, 24, 60, 24, '#f8f6ee'); }
  if (kind === 'hachimaki') { p.shape(poly(35, 22, 61, 21, 61, 25, 35, 26), cloth.white); for (let x = 37; x < 60; x += 4) p.line(x, 25, x + 2, 22, cloth.white[0]); p.shape(union(ellipse(63, 21, 3, 3), poly(63, 20, 72, 13, 69, 21), poly(63, 22, 71, 30, 64, 27)), cloth.white); }
  if (kind === 'tenugui') { p.shape(poly(34, 27, 35, 17, 43, 11, 55, 11, 61, 17, 62, 27, 55, 23, 41, 23), cloth.navy); for (const [x, y] of [[40, 18], [47, 15], [54, 19], [58, 23]]) p.dot(x, y, '#e8f0f8'); p.shape(poly(32, 25, 37, 22, 36, 34, 31, 32), cloth.navy); }
  if (kind === 'ribbon') { both((_, x) => p.shape(poly(x(2), 13, x(13), 6, x(13), 18), cloth.red)); p.shape(ellipse(48, 13, 3, 3), cloth.red); }
  if (kind === 'headphones') { for (let a = 0; a <= 40; a++) { const t = Math.PI + (a / 40) * Math.PI; for (const r of [17, 18]) p.dot(Math.round(48 + Math.cos(t) * r), Math.round(30 + Math.sin(t) * r), '#2a2730'); } both((_, x) => p.shape(ellipse(x(16), 34, 4, 7), cloth.orange)); }
}

function person(look: Look) {
  return (p: Pixels, expr: Expr): void => {
    const b = builds[look.build];
    const skin = look.skin ?? (look.old ? SKIN_OLD : SKIN);
    const c = hair[look.color];
    p.shift(b.dy, () => { look.back?.(p); hairBack(p, look.hair, c); });
    body(p, look, b);
    p.shift(b.dy, () => {
      headShape(p, skin, look.jaw, b.arm >= 10 ? 8 : b.arm <= 7 ? 4 : 6);
      features(p, look, expr, skin);
      hairFront(p, look.hair, c);
      if (look.hat) hat(p, look.hat, cloth[look.coat]);
      look.extra?.(p);
    });
    arms(p, look, b);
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
  mina: person({ build: 'plump', hair: 'topknot', color: 'brown', wear: 'apron', coat: 'pink', inner: 'cream', marks: ['mole'], blush: true,
    jaw: [13.5, 17, 11, 46, 4], face: { eye: ['dot', 4, 0, 0, 0], brow: [5, -2, 2, 1, 4], nose: ['button', 3], mouth: [7, 2, 0] }, item: sheet(36, 84, 22, 19, cloth.green) }),
  ren: person({ build: 'lanky', hair: 'messy', color: 'black', wear: 'hoodie', coat: 'grey',
    jaw: [11, 16, 7, 50, 2], face: { eye: ['lidded', 4, 1, -1, 0], brow: [6, -1, 0, 1, 3], nose: ['line', 3], mouth: [4, -1, 0] }, item: sheet(39, 88, 18, 14) }),
  hal: person({ build: 'broad', hair: 'buzz', color: 'grey', wear: 'suspenders', coat: 'camel', inner: 'brown', skin: TAN, old: true, hat: 'helmet', beard: beards.bushy,
    jaw: [13, 18, 12, 47, 7], face: { eye: ['line', 4, 1, 0, -1], brow: [6, 1, 1, 3, 3], nose: ['ball', 4], mouth: [7, 0, 0] }, item: items.stone }),
  kai: person({ build: 'average', hair: 'mash', color: 'black', wear: 'turtle', coat: 'black', hat: 'headphones', glasses: specs.thick,
    jaw: [14, 18, 11, 46, 5], face: { eye: ['open', 3, 2, 0, 0], brow: [4, 0, 0, 2, 5], nose: ['flat', 3], mouth: [5, 0, 0] }, item: items.laptop }),
  souma: person({ build: 'tall', hair: 'slick', color: 'grey', wear: 'labcoat', coat: 'white', inner: 'navy', beard: beards.patchy,
    jaw: [11, 15, 8, 50, 4], face: { eye: ['sharp', 5, 0, 1, 0], brow: [7, 3, 0, 1, 3], nose: ['bridge', 8], mouth: [7, -2, 0] }, extra: (p) => { for (let i = 0; i < 26; i++) { p.dot(38 + Math.round(i * 0.15), 55 + i, '#3a3a42'); p.dot(58 - Math.round(i * 0.15), 55 + i, '#3a3a42'); } p.shape(ellipse(54, 84, 3.4, 3.4), cloth.grey); } }),
  shiori: person({ build: 'petite', hair: 'braid', color: 'chestnut', wear: 'shawl', coat: 'olive', inner: 'mustard', marks: ['freckles'], glasses: specs.oval,
    jaw: [12.5, 18, 7, 46, 2], face: { eye: ['round', 3, 1, 0, 1], brow: [4, -1, 2, 1, 5], nose: ['point', 3], mouth: [5, 1, 0] }, back: (p) => p.shape(poly(62, 56, 84, 60, 82, 104, 66, 100), cloth.brown), item: book('red') }),
  tokiwa: person({ build: 'hunched', hair: 'bald', color: 'white', wear: 'cardigan', coat: 'brown', inner: 'cream', old: true, beard: beards.sage, glasses: specs.halfmoon,
    jaw: [11.5, 15, 7, 49, 3], face: { eye: ['droop', 3, 2, -1, 0], brow: [7, -2, 1, 2, 5], nose: ['hook', 8], mouth: [6, 1, 0] }, item: book('green') }),
  aria: person({ build: 'slim', hair: 'wavy', color: 'red', wear: 'dress', coat: 'purple', inner: 'black', earrings: true, marks: ['lips'], hat: 'fedora',
    jaw: [12, 17, 6, 48, 2], face: { eye: ['lash', 5, 0, 2, 0], brow: [6, 0, 2, 1, 5], nose: ['line', 4], mouth: [6, 1, 2] }, item: items.guitar }),
  ruka: person({ build: 'sloped', hair: 'undercut', color: 'navy', wear: 'overalls', coat: 'black', inner: 'camel', hat: 'beret', earrings: true,
    jaw: [12.5, 18, 11, 45, 6], face: { eye: ['sharp', 4, 2, 2, 0], brow: [7, 2, -1, 1, 3], nose: ['point', 6], mouth: [8, -1, 0] }, item: items.palette }),
  gen: person({ build: 'broad', hair: 'flattop', color: 'black', wear: 'uniform', coat: 'navy', skin: TAN, hat: 'police',
    jaw: [14, 19, 12, 47, 8], face: { eye: ['open', 4, 0, 0, -1], brow: [8, 1, 0, 3, 4], nose: ['wide', 5], mouth: [9, 0, 0] }, item: book('black', 38, 86) }),
  madoka: person({ build: 'power', hair: 'middle', color: 'black', wear: 'suit', coat: 'grey', earrings: true, marks: ['lips', 'mole'],
    jaw: [11.5, 16, 8, 47, 3], face: { eye: ['lash', 3, 1, 1, 0], brow: [5, 1, 1, 1, 6], nose: ['bridge', 4], mouth: [7, 1, 1] }, item: sheet(40, 86, 17, 17, cloth.pink) }),
  kuramoto: person({ build: 'stout', hair: 'thin', color: 'grey', wear: 'vest', coat: 'camel', inner: 'sky', old: true, beard: beards.brush, glasses: specs.rimless,
    jaw: [14, 19, 13, 46, 6], face: { eye: ['line', 3, 2, -1, 0], brow: [5, -3, 0, 2, 4], nose: ['ball', 6], mouth: [6, 2, 0] }, item: (p) => { sheet(34, 82, 28, 21)(p); p.line(39, 86, 57, 99, '#8e2e2c'); p.line(39, 99, 57, 86, '#2e6da8'); } }),
  irene: person({ build: 'tall', hair: 'hime', color: 'blond', wear: 'trench', coat: 'camel', inner: 'green', skin: PALE, glasses: specs.catEye,
    jaw: [11, 14, 8, 50, 3], face: { eye: ['open', 5, 0, 1, 1], brow: [7, -1, 2, 1, 5], nose: ['hook', 7], mouth: [5, 0, 1] }, item: book('blue') }),
  kotoha: person({ build: 'petite', hair: 'odango', color: 'black', wear: 'sweater', coat: 'mustard', glasses: specs.huge, blush: true,
    jaw: [13, 20, 8, 45, 3], face: { eye: ['round', 4, 0, 0, 1], brow: [3, 0, 1, 1, 7], nose: ['button', 2], mouth: [4, 0, 1] }, item: cards }),
  noboru: person({ build: 'stout', hair: 'afro', color: 'brown', wear: 'tee', coat: 'teal', inner: 'cream', skin: TAN, beard: beards.strap,
    jaw: [14.5, 18, 12, 48, 6], face: { eye: ['dot', 5, 1, 0, 0], brow: [7, -1, 3, 2, 5], nose: ['wide', 7], mouth: [11, 2, 1] }, item: (p) => { sheet(36, 86, 24, 16, cloth.sky, false)(p); p.shape(poly(38, 100, 45, 91, 50, 97, 54, 93, 58, 100), cloth.green); p.shape(ellipse(54, 90, 2.4, 2.4), GOLD); } }),
  sae: person({ build: 'slim', hair: 'bob', color: 'brown', wear: 'blouse', coat: 'navy', inner: 'white', glasses: specs.topRim,
    jaw: [12, 17, 9, 46, 4], face: { eye: ['lidded', 4, 0, 1, 0], brow: [6, 0, 0, 1, 4], nose: ['line', 6], mouth: [6, 0, 0] }, extra: (p) => { p.line(40, 56, 46, 78, '#2e6da8'); p.line(56, 56, 50, 78, '#2e6da8'); sheet(43, 78, 11, 9, cloth.white, false)(p); }, item: sheet(38, 90, 20, 13, cloth.camel) }),
  fuu: person({ build: 'lanky', hair: 'long', color: 'white', wear: 'coat', coat: 'navy', inner: 'grey', hat: 'knit',
    jaw: [11.5, 17, 9, 49, 5], face: { eye: ['line', 5, 1, 1, 0], brow: [8, 0, 1, 1, 3], nose: ['bridge', 6], mouth: [5, 0, 0] }, item: items.lantern }),
  riku: person({ build: 'power', hair: 'dreads', color: 'chestnut', wear: 'tank', coat: 'orange', skin: TAN, hat: 'sportsband',
    jaw: [12, 18, 10, 47, 4], face: { eye: ['open', 4, 1, 2, 0], brow: [6, 3, 1, 2, 4], nose: ['flat', 5], mouth: [8, 0, 0] } }),
  yoshio: person({ build: 'average', hair: 'short', color: 'black', wear: 'suit', coat: 'grey',
    jaw: [12, 17, 10, 47, 4], face: { eye: ['open', 3, 1, 0, 0], brow: [5, 0, 1, 1, 5], nose: ['line', 4], mouth: [6, 0, 0] } }),
  nagi: person({ build: 'sloped', hair: 'uneven', color: 'grey', wear: 'turtle', coat: 'cream', inner: 'cream', skin: PALE,
    jaw: [12.5, 18, 9, 46, 3], face: { eye: ['droop', 4, 1, 0, 1], brow: [4, 0, 0, 1, 6], nose: ['button', 1], mouth: [3, 0, 0] } }),
  leon: person({ build: 'power', hair: 'pompadour', color: 'blond', wear: 'jacket', coat: 'wine', inner: 'white', beard: beards.waxed,
    jaw: [11.5, 14, 9, 49, 4], face: { eye: ['lidded', 5, 0, 0, 0], brow: [8, -2, 3, 2, 5], nose: ['point', 7], mouth: [9, 3, 0] }, item: (p) => { sheet(52, 72, 16, 24, cloth.cream)(p); p.line(30, 100, 20, 78, '#e8e0c8'); p.line(20, 78, 17, 68, '#f8f4e4'); } }),
  tsumugi: person({ build: 'petite', hair: 'twin', color: 'navy', wear: 'sailor', coat: 'navy', hat: 'ribbon', blush: true,
    jaw: [13, 19, 7, 45, 2], face: { eye: ['lash', 4, 2, 0, 1], brow: [4, -2, 1, 1, 6], nose: ['flat', 2], mouth: [6, 2, 0] }, item: (p) => { sheet(30, 84, 36, 19, cloth.cream, false)(p); p.line(34, 98, 44, 90, '#8e2e2c'); p.line(44, 90, 52, 95, '#8e2e2c'); p.line(52, 95, 61, 87, '#8e2e2c'); p.shape(poly(54, 93, 58, 99, 50, 99), cloth.green); } }),
  jin: person({ build: 'hunched', hair: 'spiky', color: 'brown', wear: 'jacket', coat: 'black', inner: 'purple', marks: ['scar'], beard: beards.shadow,
    jaw: [13, 17, 12, 47, 5], face: { eye: ['sharp', 3, 1, -1, 0], brow: [7, 1, -1, 2, 3], nose: ['wide', 6], mouth: [7, -1, 0] }, item: (p) => { sheet(39, 82, 18, 21, cloth.white, false)(p); for (let i = 0; i < 4; i++) { p.line(41, 85 + i * 5, 55, 85 + i * 5, '#46424e'); p.line(41 + i * 5, 85, 41 + i * 5, 100, '#46424e'); } } }),
  dojima: person({ build: 'stout', hair: 'punch', color: 'black', wear: 'apron', coat: 'white', inner: 'green', skin: TAN, hat: 'hachimaki', beard: beards.horseshoe,
    jaw: [15, 19, 13, 48, 9], face: { eye: ['dot', 3, 2, 0, -1], brow: [6, 3, 0, 3, 5], nose: ['ball', 5], mouth: [10, 2, 0] }, item: items.vegetable }),
  shigure: person({ build: 'lanky', hair: 'parted', color: 'black', wear: 'suspenders', coat: 'white', inner: 'black', old: true, beard: beards.pencil,
    jaw: [11, 15, 8, 49, 5], face: { eye: ['droop', 5, 1, -2, 0], brow: [7, -3, 1, 1, 4], nose: ['hook', 6], mouth: [5, -1, 0] }, item: items.camera }),
  momo: person({ build: 'plump', hair: 'fluffy', color: 'chestnut', wear: 'overalls', coat: 'cream', inner: 'brown', marks: ['freckles'], hat: 'kerchief',
    jaw: [14, 18, 10, 45, 4], face: { eye: ['round', 5, 0, 0, 0], brow: [5, -1, 2, 2, 6], nose: ['button', 4], mouth: [9, 3, 0] }, item: items.spoon }),
  kusabi: person({ build: 'slim', hair: 'side', color: 'brown', wear: 'gakuran', coat: 'navy', hat: 'postman',
    jaw: [11.5, 18, 8, 48, 3], face: { eye: ['open', 4, 2, -1, 0], brow: [6, -3, 0, 2, 5], nose: ['line', 7], mouth: [4, -1, 1] }, extra: (p) => { p.line(34, 60, 66, 100, '#48301c'); p.line(35, 60, 67, 100, '#6e4c2e'); p.shape(poly(62, 92, 82, 92, 80, 112, 64, 112), cloth.brown); }, item: items.letters }),
  olga: person({ build: 'tall', hair: 'highbun', color: 'black', wear: 'dress', coat: 'black', inner: 'wine', skin: PALE, earrings: true, marks: ['lips'],
    jaw: [11, 16, 6, 49, 2], face: { eye: ['sharp', 5, 1, 2, -1], brow: [8, 2, 2, 1, 4], nose: ['bridge', 7], mouth: [5, -2, 2] }, item: items.mask }),
  itsuki: person({ build: 'broad', hair: 'crop', color: 'black', wear: 'happi', coat: 'blue', inner: 'white', hat: 'tenugui',
    jaw: [13.5, 19, 12, 46, 7], face: { eye: ['line', 3, 0, 1, 0], brow: [7, 0, -1, 2, 4], nose: ['flat', 6], mouth: [8, 1, 0] }, item: items.tofu }),
  /** 地図の老人。物語の過去の客 */
  inami: person({ build: 'sloped', face: { eye: ['line', 4, 1, -1, 0], brow: [7, -2, 2, 2, 3], nose: ['bridge', 6], mouth: [7, 1, 0] }, jaw: [11.5, 16, 10, 48, 5],
    hair: 'bald', color: 'grey', wear: 'kimono', coat: 'brown', inner: 'grey', old: true,
    extra: (p) => { p.shape(union(ellipse(48, 13, 4, 3), poly(45, 15, 51, 15, 53, 19, 43, 19)), hair.grey); },
    item: (p) => { p.shape(ellipse(48, 95, 10, 7), ['#6a4a1c', '#a87c30', '#d8ac54']); p.shape(ellipse(48, 95, 6, 4), cloth.cream); p.line(48, 95, 52, 92, '#8e2e2c'); p.line(48, 95, 45, 97, '#28335a'); } }),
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
