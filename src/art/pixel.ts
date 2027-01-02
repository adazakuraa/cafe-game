// 小さなドット絵の描画器。図形を重ねると、陰影と輪郭線を自動でつける。
export type Ramp = [shadow: string, base: string, light: string];
type Inside = (x: number, y: number) => boolean;

export const ellipse = (cx: number, cy: number, rx: number, ry: number): Inside =>
  (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;

export const poly = (...p: number[]): Inside => (x, y) => {
  let hit = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    const [xi, yi, xj, yj] = [p[i], p[i + 1], p[j], p[j + 1]];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};

export const union = (...shapes: Inside[]): Inside => (x, y) => shapes.some((s) => s(x, y));

export class Pixels {
  private data: (string | null)[];
  constructor(readonly width: number, readonly height: number) {
    this.data = new Array(width * height).fill(null);
  }

  private get(x: number, y: number): string | null {
    return x >= 0 && y >= 0 && x < this.width && y < this.height ? this.data[y * this.width + x] : null;
  }

  private oy = 0;

  /** draw の中で描くものを、下に dy ドットずらす */
  shift(dy: number, draw: () => void): void {
    const before = this.oy;
    this.oy += dy;
    draw();
    this.oy = before;
  }

  dot(x: number, y: number, color: string): void {
    y += this.oy;
    if (x >= 0 && y >= 0 && x < this.width && y < this.height) this.data[y * this.width + x] = color;
  }

  /** 左上から光が当たる想定で塗る。edge は下の絵との境目の線。 */
  shape(inside: Inside, [shadow, base, light]: Ramp, edge: string | null = shadow): void {
    const at = (x: number, y: number) => inside(x + 0.5, y + 0.5 - this.oy);
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (at(x, y)) {
          let color = base;
          if (!at(x + 3, y + 1)) color = shadow;
          else if (!at(x + 5, y + 2) && (x + y) % 2 === 0) color = shadow;
          else if (!at(x - 2, y - 2)) color = light;
          this.data[y * this.width + x] = color;
        } else if (edge && this.get(x, y) && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) {
          this.data[y * this.width + x] = edge;
        }
      }
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, color: string): void {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.dot(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), color);
  }

  toCanvas(outline = '#1d1210'): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = this.width;
    canvas.height = this.height;
    const g = canvas.getContext('2d')!;
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const color = this.get(x, y)
          ?? (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1) ? outline : null);
        if (color) { g.fillStyle = color; g.fillRect(x, y, 1, 1); }
      }
    }
    return canvas;
  }
}
