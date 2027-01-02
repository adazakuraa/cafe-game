// 客のドット絵(96x128)。腰から上で、106行目あたりがカウンターの高さ。
import { Pixels, ellipse, poly, union, type Ramp } from './pixel';
import { GOLD, INK, SKIN, SKIN_OLD, face, hands, head, type Expr } from './parts';
import { cast } from './cast';

export type { Expr };

function yuno(p: Pixels, e: Expr): void {
  const HAIR: Ramp = ['#17101c', '#2b2033', '#55415f'];
  const CLOAK: Ramp = ['#2f1630', '#54294c', '#7c4670'];
  const COLLAR: Ramp = ['#4a2546', '#78426a', '#a46691'];
  p.shape(poly(34, 22, 62, 22, 68, 50, 72, 82, 60, 78, 36, 78, 24, 82, 28, 50), HAIR);
  p.shape(poly(38, 52, 58, 52, 74, 62, 80, 86, 88, 128, 8, 128, 16, 86, 22, 62), CLOAK);
  p.line(48, 72, 44, 127, CLOAK[0]); p.line(30, 90, 24, 127, CLOAK[0]); p.line(66, 90, 74, 127, CLOAK[0]); p.line(31, 90, 25, 127, CLOAK[2]);
  head(p, SKIN);
  p.shape(poly(36, 46, 43, 55, 48, 62, 53, 55, 60, 46, 62, 60, 48, 72, 34, 60), COLLAR);
  p.shape(ellipse(48, 63, 3, 3), GOLD);
  p.shape(poly(35, 36, 35, 22, 40, 16, 50, 15, 47, 21, 42, 25, 39, 31, 38, 45, 35, 46), HAIR);
  p.shape(poly(49, 15, 57, 17, 61, 23, 61, 45, 58, 44, 57, 30, 53, 23), HAIR);
  p.shape(ellipse(48, 12, 8, 7), HAIR);
  p.line(38, 5, 60, 19, GOLD[1]); p.line(38, 6, 60, 20, GOLD[0]); p.shape(ellipse(38, 5, 2, 2), GOLD);
  face(p, e, SKIN, '#2b2033', '#9a3c4a', { eye: ['lidded', 5, 0, 1, 0], brow: [6, -1, 1, 1, 4], nose: ['line', 5], mouth: [6, 0, 1] });
  p.dot(36, 41, GOLD[2]); p.dot(36, 42, GOLD[1]); p.dot(60, 41, GOLD[2]); p.dot(60, 42, GOLD[1]);
  p.shape(poly(22, 64, 30, 70, 32, 88, 42, 96, 36, 106, 20, 96, 16, 80), COLLAR);
  p.shape(poly(74, 64, 66, 70, 64, 88, 54, 96, 60, 106, 76, 96, 80, 80), COLLAR);
  p.shape(union(ellipse(48, 99, 9, 8), poly(43, 88, 53, 88, 52, 96, 44, 96)), ['#8a7450', '#bda572', '#dcc795']);
  p.line(43, 91, 53, 91, '#5e3a24');
  hands(p, SKIN);
}

function theo(p: Pixels, e: Expr): void {
  const HAIR: Ramp = ['#4a2716', '#74431f', '#a4682f'];
  const COAT: Ramp = ['#354425', '#566b37', '#7d934f'];
  const LEATHER: Ramp = ['#4a2c18', '#744728', '#a06c40'];
  p.shape(ellipse(71, 84, 16, 22), LEATHER);
  p.shape(poly(40, 50, 56, 50, 63, 54, 68, 58, 70, 66, 66, 92, 68, 128, 28, 128, 30, 92, 26, 66, 28, 58, 33, 54), COAT); // 細身
  p.line(48, 68, 48, 127, COAT[0]); p.line(49, 68, 49, 127, COAT[2]);
  for (const y of [78, 90]) p.shape(ellipse(52, y, 1.8, 1.8), LEATHER);
  head(p, SKIN);
  p.shape(poly(40, 50, 48, 62, 56, 50, 62, 56, 52, 70, 48, 64, 44, 70, 34, 56), ['#b9a98a', '#e4d8bc', '#f7efdb']);
  face(p, e, SKIN, '#5a3018', '#9a4844', { eye: ['round', 4, 1, 0, 0], brow: [5, -2, 2, 1, 6], nose: ['button', 3], mouth: [8, 1, 0] });
  const curls: [number, number, number][] = [[37, 22, 6], [41, 16, 7], [49, 13, 8], [57, 17, 7], [61, 24, 6], [35, 29, 4], [62, 31, 4], [45, 20, 5], [54, 21, 5]];
  for (const [x, y, r] of curls) p.shape(ellipse(x, y, r, r), HAIR);
  p.shape(poly(56, 8, 63, 2, 72, 2, 69, 8, 61, 11), ['#4d6b2a', '#769b3e', '#a7c766']);
  p.line(57, 9, 68, 4, '#4d6b2a');
  // 丸眼鏡
  for (const cx of [43, 54]) {
    for (let a = 0; a < 48; a++) {
      const t = (a / 48) * Math.PI * 2;
      p.dot(Math.round(cx - 0.5 + Math.cos(t) * 5), Math.round(33 + Math.sin(t) * 4.6), '#3a343c');
    }
    p.dot(cx - 3, 31, '#eaf6f8');
  }
  p.line(48, 32, 49, 32, '#3a343c');
  p.line(68, 60, 32, 108, LEATHER[0]); p.line(69, 60, 33, 108, LEATHER[1]); p.line(70, 60, 34, 108, LEATHER[2]);
  p.shape(poly(24, 61, 33, 66, 32, 88, 42, 98, 36, 107, 21, 96, 18, 78), COAT);
  p.shape(poly(72, 61, 63, 66, 64, 88, 55, 98, 61, 107, 75, 96, 78, 78), COAT);
  p.shape(poly(40, 84, 57, 84, 58, 106, 39, 106), ['#6f9a9a', '#a7cbc6', '#dcf0e8']);
  p.shape(poly(42, 80, 55, 80, 55, 84, 42, 84), LEATHER);
  p.line(48, 104, 48, 91, '#3f6a2c');
  p.shape(ellipse(45, 93, 3.4, 2), ['#4d6b2a', '#769b3e', '#a7c766']);
  p.shape(ellipse(52, 90, 3.4, 2), ['#4d6b2a', '#769b3e', '#a7c766']);
  hands(p, SKIN);
}

function bald(p: Pixels, e: Expr): void {
  const GREY: Ramp = ['#8d8a88', '#c3c0ba', '#ebe8df'];
  const COAT: Ramp = ['#1b2a40', '#30486a', '#4e6d92'];
  const CAP: Ramp = ['#27211f', '#453b36', '#675a50'];
  p.shape(poly(36, 52, 60, 52, 70, 55, 77, 60, 82, 68, 84, 90, 80, 128, 16, 128, 12, 90, 14, 68, 19, 60, 26, 55), COAT); // がっしりした老人
  p.shape(poly(39, 52, 57, 52, 48, 88), ['#b9ac90', '#ddd2b8', '#f2ead6']);
  p.shape(poly(40, 66, 48, 88, 56, 66, 58, 108, 38, 108), ['#4c2a22', '#754237', '#9c604f']);
  p.line(39, 53, 47, 88, COAT[2]); p.line(57, 53, 49, 88, COAT[0]);
  for (let x = 40; x <= 66; x++) p.dot(x, Math.round(82 + 9 * Math.sin(((x - 40) / 26) * Math.PI)), x % 2 ? GOLD[1] : GOLD[2]);
  p.shape(ellipse(68, 82, 4.5, 4.5), GOLD); p.shape(ellipse(68, 82, 2.5, 2.5), ['#d9ceb0', '#f3ecd8', '#fff'], GOLD[0]);
  p.line(68, 82, 68, 80, INK);
  p.shift(4, () => {
  head(p, SKIN_OLD);
  p.shape(poly(34, 24, 39, 24, 39, 40, 36, 38), GREY); p.shape(poly(57, 24, 62, 24, 60, 38, 57, 40), GREY);
  face(p, e, SKIN_OLD, GREY[2], '#7a3b3b', { eye: ['droop', 4, 1, -1, 0], brow: [7, 2, 0, 3, 4], nose: ['hook', 7], mouth: [6, -1, 0] });
  p.line(38, 36, 40, 38, SKIN_OLD[0]); p.line(58, 36, 56, 38, SKIN_OLD[0]);
  p.shape(poly(48, 39, 43, 39, 39, 43, 38, 47, 44, 44, 48, 42, 52, 44, 58, 47, 57, 43, 53, 39), GREY);
  p.shape(poly(34, 24, 36, 13, 44, 9, 56, 10, 62, 16, 62, 24), CAP);
  p.shape(poly(31, 22, 62, 22, 66, 26, 31, 26), CAP);
  for (let a = 0; a < 40; a++) {
    const t = (a / 40) * Math.PI * 2;
    p.dot(Math.round(53.5 + Math.cos(t) * 4.6), Math.round(33 + Math.sin(t) * 4.4), GOLD[1]);
  }
  p.line(58, 35, 61, 48, GOLD[0]); p.line(61, 48, 58, 58, GOLD[0]);
  });
  p.shape(poly(18, 60, 29, 66, 29, 88, 41, 97, 35, 107, 17, 97, 12, 80), COAT);
  p.shape(poly(78, 60, 67, 66, 67, 88, 56, 97, 62, 107, 79, 97, 84, 80), COAT);
  hands(p, SKIN_OLD);
}

const painters = { yuno, theo, bald, ...cast };
export type GuestId = keyof typeof painters;

export function drawGuest(id: GuestId, expr: Expr): HTMLCanvasElement {
  const p = new Pixels(96, 128);
  painters[id](p, expr);
  return p.toCanvas();
}
